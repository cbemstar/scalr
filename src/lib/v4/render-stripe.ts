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
import { brandEmail } from "@/lib/v4/render-email"
import { sendPurchase } from "@/lib/v4/render-purchase"
import {
  balanceDue,
  depositPaid,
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

export type CheckoutKind = "deposit" | "balance"

/**
 * A Checkout Session for the job: the deposit Karan requested, or the balance once the previews
 * are approved (the price less any paid deposit). The caller has already checked the key, the
 * approval and the amount.
 */
export async function createCheckout(job: RenderJob, kind: CheckoutKind = "balance") {
  const origin = siteOrigin()
  const back = `${origin}${rendersPreviewPage(job.id)}`
  const who = job.client.business || job.client.name
  const deposit = kind === "deposit"
  const amount = deposit ? job.deposit?.amount ?? 0 : balanceDue(job) ?? 0
  const paidBefore = depositPaid(job)
  const session = await stripe<StripeSession>("/checkout/sessions", {
    method: "POST",
    form: {
      mode: "payment",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "nzd",
      "line_items[0][price_data][unit_amount]": String(amount),
      "line_items[0][price_data][product_data][name]": (deposit ? `Scalr renders deposit: ${who}` : `Scalr renders: ${who}`).slice(0, 120),
      "line_items[0][price_data][product_data][description]": deposit
        ? `50% deposit to start your renders. Job ${job.id}`
        : paidBefore
          ? `${job.previews.length} render(s), full resolution. Balance after your ${formatNzd(paidBefore)} deposit. Job ${job.id}`
          : `${job.previews.length} render(s), full resolution. Job ${job.id}`,
      customer_email: job.client.email,
      client_reference_id: job.id,
      "metadata[job_id]": job.id,
      "metadata[kind]": kind,
      "payment_intent_data[metadata][job_id]": job.id,
      "payment_intent_data[metadata][kind]": kind,
      "payment_intent_data[description]": `${deposit ? "Deposit" : "Renders"}: ${who} (${job.id})`.slice(0, 200),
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
  if (session.metadata?.kind === "deposit") return confirmDeposit(job, session, notify)
  if (isPaid(job)) {
    if (session.payment_status === "paid" && job.payment?.sessionId !== session.id) {
      if (notify) await mismatchEmail(job, session, "This job was already paid, so this is a second payment.")
    } else if (notify && job.payment?.sessionId === session.id && !job.paidNotifiedAt) {
      job.paidNotifiedAt = new Date().toISOString()
      await saveJob(job)
      await onPaid(job)
    }
    return { job, newlyPaid: false }
  }
  const matches =
    session.payment_status === "paid" &&
    session.currency === "nzd" &&
    typeof balanceDue(job) === "number" &&
    session.amount_total === balanceDue(job)
  if (!matches) {
    if (session.payment_status === "paid") {
      console.error("Render payment did not match job", job.id, session.id)
      if (notify) await mismatchEmail(job, session, `The amount due is ${formatNzd(balanceDue(job) ?? 0)}, so the files stayed locked.`)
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
  if (notify) await onPaid(job)
  return { job, newlyPaid: true }
}

/** Marks the deposit paid from a Checkout Session, once, with the same checks as the balance. */
async function confirmDeposit(job: RenderJob, session: StripeSession, notify: boolean) {
  const d = job.deposit
  if (!d) {
    if (session.payment_status === "paid" && notify) await mismatchEmail(job, session, "No deposit was requested for this job.")
    return { job, newlyPaid: false }
  }
  if (d.paidAt) {
    if (session.payment_status === "paid" && d.sessionId !== session.id) {
      if (notify) await mismatchEmail(job, session, "The deposit was already paid, so this is a second payment.")
    } else if (notify && d.sessionId === session.id && !d.notifiedAt) {
      d.notifiedAt = new Date().toISOString()
      await saveJob(job)
      await onDepositPaid(job)
    }
    return { job, newlyPaid: false }
  }
  const matches = session.payment_status === "paid" && session.currency === "nzd" && session.amount_total === d.amount
  if (!matches) {
    if (session.payment_status === "paid") {
      console.error("Render deposit did not match job", job.id, session.id)
      if (notify) await mismatchEmail(job, session, `The deposit requested is ${formatNzd(d.amount)}.`)
    }
    return { job, newlyPaid: false }
  }
  const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || ""
  d.paidAt = new Date().toISOString()
  d.sessionId = session.id
  d.paymentIntent = pi
  d.livemode = session.livemode
  if (notify) d.notifiedAt = d.paidAt
  await saveJob(job)
  if (notify) await onDepositPaid(job)
  return { job, newlyPaid: true }
}

/** Runs once per payment, from the webhook. The first payment on an order is what Meta counts. */
const onDepositPaid = (job: RenderJob) => Promise.all([depositEmails(job), sendPurchase(job)])
const onPaid = (job: RenderJob) => Promise.all([paidEmails(job), job.deposit?.paidAt ? null : sendPurchase(job)])

async function depositEmails(job: RenderJob) {
  const d = job.deposit!
  const amount = formatNzd(d.amount)
  const karan = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const admin = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
  const first = firstName(job.client.name)
  const test = d.livemode === false
  const who = job.client.business || job.client.name
  await Promise.all([
    sendEmail({
      to: karan,
      subject: `Deposit paid${test ? " (Stripe TEST payment)" : ""}: ${who}, ${amount}`,
      text: `${job.client.name} paid the ${amount} deposit for job ${job.id}${test ? " (Stripe TEST payment)" : ""}. You can start the drafts.\n${admin}`,
      html: brandEmail({
        label: "Deposit paid",
        title: `${who} paid the ${amount} deposit`,
        paragraphs: [`Job ${esc(job.id)} is ready to start.`],
        note: test ? "Stripe TEST payment: no real money moved." : undefined,
        cta: { href: admin, label: "Open the job" },
      }),
    }),
    sendEmail({
      to: job.client.email,
      replyTo: karan,
      subject: "Deposit received, I'm starting on your renders",
      text: `Hi ${first},\n\nThanks, your ${amount} deposit went through. I'm starting on your renders now and I'll email you when the previews are ready to review: ${link}\n\nKaran\nScalr`,
      html: brandEmail({
        label: "Deposit received",
        title: "Thanks, I'm starting on your renders",
        preheader: `Your ${amount} deposit went through.`,
        paragraphs: [
          `Hi ${esc(first)},`,
          `Your ${esc(amount)} deposit went through. I'm starting on your renders now, and I'll email you when the previews are ready to review.`,
          "The balance is due when you approve the previews.",
        ],
        cta: { href: link, label: "Open your review page" },
        signoff: true,
      }),
    }),
  ])
}

async function mismatchEmail(job: RenderJob, session: StripeSession, why: string) {
  const karan = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  // Not formatNzd: a payment lands here when something is off, and that can be the currency.
  const paid = `${((session.amount_total ?? 0) / 100).toFixed(2)} ${(session.currency || "").toUpperCase()}`
  const admin = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  await sendEmail({
    to: karan,
    subject: `Check this payment: ${job.client.business || job.client.name}`,
    text: `Stripe took ${paid} for job ${job.id} (session ${session.id}). ${why}\nRefund it in Stripe, or mark the job paid on the review page: ${admin}`,
    html: brandEmail({
      label: "Check this payment",
      title: `Stripe took ${paid} that didn't match`,
      paragraphs: [`Job ${esc(job.id)}, session ${esc(session.id)}. ${esc(why)}`, "Refund it in Stripe, or mark the job paid on the job page."],
      cta: { href: admin, label: "Open the job" },
    }),
  })
}

async function paidEmails(job: RenderJob) {
  const amount = formatNzd(job.payment?.amount ?? balanceDue(job) ?? 0)
  const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
  const first = firstName(job.client.name)
  const karan = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const test = job.payment?.livemode === false ? " (Stripe TEST payment)" : ""
  await Promise.all([
    sendEmail({
      to: karan,
      subject: `Paid${test}: ${job.client.business || job.client.name}, ${amount}`,
      text: `${job.client.name} paid ${amount} for job ${job.id}${test}.\nReview page: ${siteOrigin()}/api/renders/admin?job=${job.id}`,
      html: brandEmail({
        label: "Paid",
        title: `${job.client.business || job.client.name} paid ${amount}`,
        paragraphs: [`Job ${esc(job.id)} is paid and the full files are unlocked for the client.`],
        note: test ? "Stripe TEST payment: no real money moved." : undefined,
        cta: { href: `${siteOrigin()}/api/renders/admin?job=${job.id}`, label: "Open the job" },
      }),
    }),
    sendEmail({
      to: job.client.email,
      replyTo: karan,
      subject: "Your renders are ready to download",
      text: `Hi ${first},\n\nThanks, your payment of ${amount} went through. Your renders are unlocked: ${link}\n\nThe 4K files take a few minutes to finish. Full HD and Web sizes are there straight away, and you can still comment if you'd like any changes.\n\nKaran\nScalr`,
      html: brandEmail({
        label: "Your renders",
        title: "Your renders are ready to download",
        preheader: `Your payment of ${amount} went through.`,
        paragraphs: [`Hi ${esc(first)},`, `Thanks, your payment of ${esc(amount)} went through. Your renders are unlocked on your review page.`,
          "The 4K files take a few minutes to finish. Full HD and Web sizes are there straight away, and you can still comment if you'd like any changes."],
        cta: { href: link, label: "Download your renders" },
        signoff: true,
      }),
    }),
  ])
}
