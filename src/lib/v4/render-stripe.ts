/**
 * Stripe Checkout for render jobs, called over Stripe's REST API with fetch (no SDK).
 *
 *   createCheckout   one Checkout Session per "Pay" press, for the job's approved price in NZD
 *   verifyWebhook    checks the Stripe-Signature header on /api/renders/stripe-webhook
 *   confirmSession   marks the job paid, but only from a session Stripe itself reports as paid
 *                    for this job, in NZD, for exactly the job's amount
 *
 * Env: STRIPE_SECRET_KEY (sk_test_… while testing) and STRIPE_WEBHOOK_SECRET (whsec_…).
 * Payment is confirmed by the webhook, and again by reading the session from Stripe when the
 * client comes back from checkout. The redirect alone never unlocks anything.
 */
import { createHmac, timingSafeEqual } from "node:crypto"

import { rendersPreviewHref, rendersPreviewPage } from "@/content/v4/renders"
import {
  esc,
  firstName,
  formatNzd,
  isPaid,
  loadJob,
  saveJob,
  sendEmail,
  setStatus,
  siteOrigin,
  type RenderJob,
} from "@/lib/v4/renders"

const API = "https://api.stripe.com/v1"

export const stripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY)
export const stripeTestMode = () => /^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY || "")

export type StripeSession = {
  id: string
  url: string | null
  payment_status: "paid" | "unpaid" | "no_payment_required"
  status: "open" | "complete" | "expired"
  amount_total: number | null
  currency: string | null
  livemode: boolean
  client_reference_id: string | null
  metadata: Record<string, string> | null
  payment_intent: string | { id: string } | null
}

async function stripe<T>(path: string, init: { method?: "GET" | "POST"; form?: Record<string, string> } = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(init.form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: init.form ? new URLSearchParams(init.form).toString() : undefined,
    cache: "no-store",
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } }
  if (!res.ok) throw new Error(`Stripe ${res.status}: ${data.error?.message || "request failed"}`)
  return data
}

/** A Checkout Session for the job. The caller has already checked the key, approval and amount. */
export async function createCheckout(job: RenderJob) {
  const origin = siteOrigin()
  const back = `${origin}${rendersPreviewPage(job.id)}`
  const session = await stripe<StripeSession>("/checkout/sessions", {
    method: "POST",
    form: {
      mode: "payment",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "nzd",
      "line_items[0][price_data][unit_amount]": String(job.amount),
      "line_items[0][price_data][product_data][name]": `Scalr renders: ${job.client.business || job.client.name}`.slice(0, 120),
      "line_items[0][price_data][product_data][description]": `${job.previews.length} render(s), full resolution. Job ${job.id}`,
      customer_email: job.client.email,
      client_reference_id: job.id,
      "metadata[job_id]": job.id,
      "payment_intent_data[metadata][job_id]": job.id,
      success_url: `${back}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${back}?checkout=cancelled`,
    },
  })
  if (!session.url) throw new Error("Stripe returned no checkout URL")
  return session
}

/** Closes an open Checkout Session so it can't be paid any more. Errors are ignored (it may be done). */
export async function expireSession(id: string | undefined) {
  if (!id || !stripeConfigured() || !/^cs_[A-Za-z0-9_]+$/.test(id)) return
  try {
    await stripe(`/checkout/sessions/${id}/expire`, { method: "POST", form: {} })
  } catch {
    /* already complete or expired */
  }
}

export const retrieveSession = (id: string) =>
  /^cs_[A-Za-z0-9_]+$/.test(id) ? stripe<StripeSession>(`/checkout/sessions/${id}`) : Promise.reject(new Error("Bad session id"))

/**
 * Verifies a webhook body against the Stripe-Signature header (HMAC-SHA256 of "t.body" with the
 * endpoint secret, within 5 minutes). Returns the parsed event, or null if it doesn't check out.
 */
export function verifyWebhook(body: string, header: string | null, secret = process.env.STRIPE_WEBHOOK_SECRET || "") {
  if (!secret || !header) return null
  const parts = header.split(",").map((p) => p.split("=") as [string, string])
  const t = parts.find(([k]) => k === "t")?.[1]
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v)
  if (!t || sigs.length === 0 || Math.abs(Date.now() / 1000 - Number(t)) > 300) return null
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${body}`).digest("hex"))
  const ok = sigs.some((s) => {
    const got = Buffer.from(s)
    return got.length === expected.length && timingSafeEqual(got, expected)
  })
  if (!ok) return null
  try {
    return JSON.parse(body) as { id: string; type: string; data: { object: StripeSession } }
  } catch {
    return null
  }
}

/**
 * Marks the job paid from a Checkout Session, once. Every check runs against what Stripe says:
 * paid, this job, NZD, the job's exact amount. Returns the job and whether this call paid it.
 * `notify` (the webhook) sends the "paid" emails once; the client's return visit only unlocks.
 * A paid session that doesn't match (old price, or a second payment) emails Karan to sort out.
 */
export async function confirmSession(
  session: StripeSession,
  { notify = false }: { notify?: boolean } = {}
): Promise<{ job: RenderJob | null; newlyPaid: boolean }> {
  const id = session.metadata?.job_id || session.client_reference_id || ""
  const job = await loadJob(id)
  if (!job) return { job: null, newlyPaid: false }
  if (isPaid(job)) {
    if (session.payment_status === "paid" && job.payment?.sessionId !== session.id) {
      if (notify) await mismatchEmail(job, session, "This job was already paid, so this is a second payment.")
    } else if (notify && job.payment?.sessionId === session.id && !job.paidNotifiedAt) {
      job.paidNotifiedAt = new Date().toISOString()
      await saveJob(job)
      await paidEmails(job)
    }
    return { job, newlyPaid: false }
  }
  const matches =
    session.payment_status === "paid" &&
    session.currency === "nzd" &&
    typeof job.amount === "number" &&
    session.amount_total === job.amount
  if (!matches) {
    if (session.payment_status === "paid") {
      console.error("Render payment did not match job", job.id, session.id)
      if (notify) await mismatchEmail(job, session, `The job's price is ${formatNzd(job.amount ?? 0)}, so the files stayed locked.`)
    }
    return { job, newlyPaid: false }
  }
  const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || ""
  job.paidAt = new Date().toISOString()
  job.paidVia = "stripe"
  job.payment = { sessionId: session.id, paymentIntent: pi, amount: session.amount_total ?? 0, currency: "nzd", livemode: session.livemode }
  setStatus(job, "paid")
  if (notify) job.paidNotifiedAt = new Date().toISOString()
  await saveJob(job)
  if (notify) await paidEmails(job)
  return { job, newlyPaid: true }
}

async function mismatchEmail(job: RenderJob, session: StripeSession, why: string) {
  const karan = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const paid = `${formatNzd(session.amount_total ?? 0)} ${(session.currency || "").toUpperCase()}`
  const admin = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  await sendEmail({
    to: karan,
    subject: `Check this payment: ${job.client.business || job.client.name}`,
    text: `Stripe took ${paid} for job ${job.id} (session ${session.id}). ${why}\nRefund it in Stripe, or mark the job paid on the review page: ${admin}`,
    html: `<p>Stripe took ${esc(paid)} for job ${esc(job.id)} (session ${esc(session.id)}). ${esc(why)}</p><p>Refund it in Stripe, or mark the job paid on the <a href="${esc(admin)}">review page</a>.</p>`,
  })
}

async function paidEmails(job: RenderJob) {
  const amount = formatNzd(job.amount ?? 0)
  const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
  const first = firstName(job.client.name)
  const karan = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const test = job.payment?.livemode === false ? " (Stripe TEST payment)" : ""
  await Promise.all([
    sendEmail({
      to: karan,
      subject: `Paid${test}: ${job.client.business || job.client.name}, ${amount}`,
      text: `${job.client.name} paid ${amount} for job ${job.id}${test}.\nReview page: ${siteOrigin()}/api/renders/admin?job=${job.id}`,
      html: `<p>${esc(job.client.name)} paid ${esc(amount)} for job ${esc(job.id)}${esc(test)}.</p><p><a href="${esc(`${siteOrigin()}/api/renders/admin?job=${job.id}`)}">Open the job</a></p>`,
    }),
    sendEmail({
      to: job.client.email,
      replyTo: karan,
      subject: "Your renders are ready to download",
      text: `Hi ${first},\n\nThanks, your payment of ${amount} went through. Your full-resolution renders are ready: ${link}\n\nKaran\nScalr`,
      html: `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><p>Hi ${esc(first)},</p><p>Thanks, your payment of ${esc(amount)} went through. <a href="${esc(link)}">Download your full-resolution renders</a>.</p><p>Karan<br/>Scalr</p></div>`,
    }),
  ])
}
