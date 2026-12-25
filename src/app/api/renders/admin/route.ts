/**
 * The form handlers behind the renders admin (the pages are in src/app/admin/renders).
 *
 *   GET  /api/renders/admin[?job=<id>]   the address in Karan's emails and old bookmarks: opens the
 *        matching page under /admin
 *   POST /api/renders/admin?job=<id>, form actions:
 *     draft   — make AI drafts (one per line of "views"), optional extra note
 *     publish — pick drafts for the client's watermarked preview, set the price (NZD) and a
 *               message, then email the client their private review link
 *     reply   — answer the client's comments (optionally emailing them)
 *     attach  — add renders Karan uploaded himself on the job page
 *     deposit — set the total price and ask for a deposit (emails the client a link to pay it)
 *     status  — mark the job paid (outside Stripe) or delivered
 *     make-4k — make missing 4K files, then copy the files to Google Drive
 *     drive   — copy a paid job's files to Google Drive now (render-drive.ts)
 *   Without a job: payment-test (NZ$1 live checkout test), storage (recount Vercel storage), tidy
 *   (run the daily Drive tidy now), send-link (email Karan a sign-in link).
 *
 * Nothing goes to the client except through these actions. Answers are JSON for the admin pages
 * and a redirect for a plain form (lib/v4/admin-reply.ts).
 */
import { after, NextResponse } from "next/server"
import { put } from "@vercel/blob"

import { rendersPreviewHref } from "@/content/v4/renders"
import { sendPurchase } from "@/lib/v4/render-purchase"
import { expireSession } from "@/lib/v4/render-stripe"
import { needsFourK } from "@/lib/v4/render-4k"
import { countStorage, driveConfigured, loadDriveToken, mb, needsHandover, readStored } from "@/lib/v4/render-drive"
import { finishPaidJob, finishPaidJobQuietly, tidyRenders } from "@/lib/v4/render-finish"
import { DEFAULT_VIEWS, makeDrafts } from "@/lib/v4/render-drafts"
import {
  belowFourK,
  esc,
  firstName,
  formatNzd,
  isPaid,
  listJobs,
  loadJob,
  measureImage,
  newCommentId,
  newJobId,
  newJobKey,
  packLabel,
  RENDER_COMMENT_MAX,
  RENDER_TERMS_VERSION,
  renderFinalsPrefix,
  saveJob,
  sendEmail,
  setStatus,
  siteOrigin,
  uploadedFile,
  type RenderJob,
} from "@/lib/v4/renders"
import { isAdmin, logout, openAdmin, safeReturn, sendSignInLink } from "@/lib/v4/admin-auth"
import { adminDeny, adminReply, wantsJson, type ReplyTone } from "@/lib/v4/admin-reply"
import { brandEmail } from "@/lib/v4/render-email"

export const maxDuration = 300

const STORAGE_PAGE = "/admin/storage"

/** "1,190" or "1190.50" typed by Karan, as NZD cents; undefined if it isn't a sensible price. */
function cents(v: FormDataEntryValue | null) {
  const dollars = Number(String(v ?? "").replace(/[$,\s]/g, ""))
  return Number.isFinite(dollars) && dollars >= 1 && dollars <= 100000 ? Math.round(dollars * 100) : undefined
}

/**
 * Makes a NZ$1 job for testing live payments end to end: one sample image published as its
 * preview, priced at $1, with Karan as the client. It then opens the client's review page, where
 * he approves and pays through the same checkout and webhook as a real job. Admin only, so the
 * page can't be found or used by anyone else.
 */
async function paymentTest(request: Request) {
  const origin = new URL(request.url).origin
  const sample = await fetch(`${origin}/v4/render-examples/example-street-render.webp`, { cache: "no-store" })
  if (!sample.ok) return adminReply(request, STORAGE_PAGE, `The test job wasn't made: its sample image didn't load (${sample.status}). Try again.`, "bad")
  const id = newJobId()
  const pathname = `${renderFinalsPrefix(id)}payment-test.webp`
  await put(pathname, Buffer.from(await sample.arrayBuffer()), { access: "private", addRandomSuffix: false, contentType: "image/webp" })
  const image = { pathname, label: "Payment test image" }
  const now = new Date().toISOString()
  const job: RenderJob = {
    id,
    key: newJobKey(),
    createdAt: now,
    updatedAt: now,
    status: "preview-sent",
    client: {
      name: "Payment test",
      email: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
      business: "Scalr",
    },
    pack: "single",
    notes: "NZ$1 live payment test. Refund it in Stripe afterwards.",
    files: [],
    termsAcceptedAt: now,
    termsVersion: RENDER_TERMS_VERSION,
    drafts: [image],
    previews: [image],
    amount: 100,
    price: formatNzd(100),
    message: "Live payment test: approve this preview, then pay NZ$1. Refund it in Stripe afterwards.",
  }
  await saveJob(job)
  const href = rendersPreviewHref(job.id, job.key)
  if (wantsJson(request)) return adminReply(request, href, "Test job made. Opening its payment page.", "good", true)
  return NextResponse.redirect(new URL(href, origin), { status: 303 })
}

export function GET(request: Request) {
  const url = new URL(request.url)
  if (url.searchParams.has("logout")) return logout(request, "/admin/sign-in")
  const job = url.searchParams.get("job") || ""
  if (/^[0-9]{8}-[0-9a-f]{8}$/.test(job)) return openAdmin(request, `/admin/renders/${job}`)
  const drive = url.searchParams.get("drive") || ""
  if (/^[a-z-]{1,20}$/.test(drive)) return openAdmin(request, `${STORAGE_PAGE}?drive=${drive}`)
  return openAdmin(request, "/admin/renders")
}

export async function POST(request: Request) {
  if (!isAdmin(request)) {
    const login = await request.formData().catch(() => null)
    return login?.get("action") === "send-link" ? sendSignInLink(request, String(login.get("to") || "")) : adminDeny(request, true)
  }
  await loadDriveToken()
  const form = await request.formData()
  const action = String(form.get("action") || "")
  // The sign-in button pressed in a tab that has since been signed in.
  if (action === "send-link") return openAdmin(request, safeReturn(String(form.get("to") || "")))
  if (action === "payment-test") return paymentTest(request)
  if (action === "storage" || action === "tidy") {
    if (action === "storage") {
      const st = await countStorage()
      return adminReply(request, STORAGE_PAGE, `Counted ${st.files} file${st.files === 1 ? "" : "s"}, ${mb(st.bytes)} in Vercel storage.`)
    }
    const r = await tidyRenders(await listJobs(1000))
    return adminReply(request, STORAGE_PAGE, r.log.length ? `Tidy: ${r.log.join(" | ")}` : "Tidy: nothing to move.")
  }
  const found = await loadJob(new URL(request.url).searchParams.get("job") || "")
  if (!found) return adminDeny(request, false)
  let job = found
  /** Back to the job with a message. */
  const done = (message: string, tone: ReplyTone = "good") => adminReply(request, `/admin/renders/${job.id}`, message, tone)

  if (action === "draft") {
    const views = String(form.get("views") || "")
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 6)
    let flash: string
    let tone: ReplyTone = "good"
    try {
      const r = await makeDrafts(job.id, views.length ? views : DEFAULT_VIEWS, String(form.get("note") || "").slice(0, 1000))
      if (r.errors.length) tone = "warn"
      flash = `${r.made} draft(s) made.${r.errors.length ? ` Problems: ${r.errors.join(" | ")}` : ""}`
    } catch (err) {
      console.error("Render draft error", err)
      tone = "warn"
      flash = "Drafting stopped with an error. Any drafts made before it are saved below."
    }
    job = (await loadJob(job.id)) ?? job
    return done(flash, tone)
  }

  if (action === "publish") {
    const picks = form.getAll("pick").map((v) => Number(v)).filter((n) => job.drafts[n])
    const before = job.previews.map((p) => p.pathname).join("|")
    // Measure any picked image saved before sizes were recorded, so the 4K check covers it.
    for (const n of picks) {
      const d = job.drafts[n]
      if (d.width && d.height) continue
      const stored = await readStored(job, d.pathname)
      if (stored) Object.assign(d, await measureImage(stored.bytes))
    }
    job.previews = picks.map((n) => job.drafts[n])
    if (!isPaid(job)) {
      const amountBefore = job.amount
      job.amount = cents(form.get("amount"))
      const imagesChanged = job.previews.map((p) => p.pathname).join("|") !== before
      // New or different images need a fresh approval before checkout.
      if (imagesChanged) job.approvedAt = undefined
      // An open checkout for the old price or images can't be paid any more.
      if (imagesChanged || job.amount !== amountBefore) {
        await expireSession(job.checkoutSessionId)
        job.checkoutSessionId = undefined
      }
    }
    job.price = job.amount ? formatNzd(job.amount) : undefined
    const paymentUrl = String(form.get("paymentUrl") || "").trim()
    job.paymentUrl = /^https:\/\//.test(paymentUrl) ? paymentUrl : undefined
    job.message = String(form.get("message") || "").slice(0, 2000)
    setStatus(job, "preview-sent")
    await saveJob(job)
    let tone: ReplyTone = job.amount || !job.previews.length ? "good" : "warn"
    let flash = `${job.previews.length} preview(s) published${job.amount ? ` at ${formatNzd(job.amount)}` : ", with no price set (the client can't pay until you set one)"}.`
    const small = job.previews.filter((p) => belowFourK(p))
    if (small.length) flash += ` ${small.length} of them will get a 4K file made once the client pays (about US$0.11 each).`
    if (form.get("notify") === "1" && job.previews.length > 0) {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = firstName(job.client.name)
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: "Your render previews are ready",
        text: `Hi ${first},\n\nYour previews are ready: ${link}\n\nLeave a comment on any image you'd like changed. When you're happy, approve them on that page and pay to unlock the full-resolution files.\n\nKaran\nScalr`,
        html: brandEmail({
          label: "Render previews",
          title: "Your previews are ready",
          preheader: "Comment on anything you'd like changed, then approve to unlock the full files.",
          paragraphs: [
            `Hi ${esc(first)},`,
            "Your watermarked previews are ready to look at.",
            "Leave a comment on any image you'd like changed. When you're happy, approve them on that page and pay to unlock the full-resolution files.",
          ],
          cta: { href: link, label: "View your renders" },
          signoff: true,
        }),
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
      if (!sent) tone = "warn"
    }
    return done(flash, tone)
  }

  if (action === "deposit") {
    if (isPaid(job) || job.deposit?.paidAt) return done("The deposit is already paid.", "bad")
    const total = cents(form.get("total"))
    const deposit = cents(form.get("deposit"))
    if (!total || !deposit || deposit >= total) return done("Enter the total price and a deposit smaller than it.", "bad")
    if (job.deposit?.checkoutSessionId && job.deposit.amount !== deposit) await expireSession(job.deposit.checkoutSessionId)
    if (job.amount !== total && job.checkoutSessionId) {
      await expireSession(job.checkoutSessionId)
      job.checkoutSessionId = undefined
    }
    job.amount = total
    job.price = formatNzd(total)
    job.deposit = job.deposit && job.deposit.amount === deposit ? job.deposit : { amount: deposit, requestedAt: new Date().toISOString() }
    await saveJob(job)
    let tone: ReplyTone = "good"
    let flash = `Deposit of ${formatNzd(deposit)} requested on a total of ${formatNzd(total)}.`
    if (form.get("notify") === "1") {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = firstName(job.client.name)
      const amount = formatNzd(deposit)
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: `Your ${amount} deposit to start your renders`,
        text: `Hi ${first},\n\nThanks for sending your plans. I've been through them and I'm ready to start. The total for your ${packLabel[job.pack]} is ${formatNzd(total)}, with a ${amount} deposit to start and the balance due when you approve the previews.\n\nPay the deposit here: ${link}\n\nKaran\nScalr`,
        html: brandEmail({
          label: "Deposit",
          title: "Ready to start on your renders",
          preheader: `Pay the ${amount} deposit and I'll get started.`,
          paragraphs: [
            `Hi ${esc(first)},`,
            "Thanks for sending your plans. I've been through them and I'm ready to start.",
            `The total for your ${esc(packLabel[job.pack])} is ${esc(formatNzd(total))}. Pay the ${esc(amount)} deposit and I'll get started. The balance is due when you approve the previews.`,
          ],
          facts: [
            ["Total", formatNzd(total)],
            ["Deposit now", amount],
            ["Balance", `${formatNzd(total - deposit)} on approval`],
          ],
          cta: { href: link, label: `Pay ${amount} deposit` },
          signoff: true,
        }),
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
      if (!sent) tone = "warn"
    }
    return done(flash, tone)
  }

  if (action === "reply") {
    const text = String(form.get("text") || "").trim().slice(0, RENDER_COMMENT_MAX)
    if (!text) return done("Write a reply first.", "bad")
    const image = String(form.get("image") || "")
    ;(job.comments ??= []).push({
      id: newCommentId(),
      at: new Date().toISOString(),
      from: "scalr",
      image: job.previews.some((p) => p.pathname === image) ? image : "",
      text,
    })
    await saveJob(job)
    let tone: ReplyTone = "good"
    let flash = "Reply posted."
    if (form.get("notify") === "1") {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = firstName(job.client.name)
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: "I replied to your comments",
        text: `Hi ${first},\n\nI've replied to your comments on your renders: ${link}\n\nKaran\nScalr`,
        html: brandEmail({
          label: "Your renders",
          title: "I replied to your comments",
          paragraphs: [`Hi ${esc(first)},`, "I've replied to your comments on your renders."],
          quote: text,
          cta: { href: link, label: "Open your review page" },
          signoff: true,
        }),
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
      if (!sent) tone = "warn"
    }
    return done(flash, tone)
  }

  if (action === "attach") {
    const prefix = renderFinalsPrefix(job.id)
    const paths = form.getAll("pathname").map(String)
    const names = form.getAll("name").map(String)
    let added = 0
    for (let i = 0; i < Math.min(paths.length, 20); i++) {
      const pathname = paths[i]
      if (!pathname.startsWith(prefix) || pathname.includes("..") || job.drafts.some((d) => d.pathname === pathname)) continue
      const file = await uploadedFile(pathname)
      if (!file || !/^image\/(png|jpeg|webp|tiff)$/.test(file.contentType)) continue
      const label = (names[i] || "").replace(/\.[a-z0-9]+$/i, "").replace(/[^\p{L}\p{N} ,.'()&-]/gu, " ").trim().slice(0, 80)
      const stored = await readStored(job, pathname)
      const size = stored ? await measureImage(stored.bytes) : {}
      job.drafts.push({ pathname, label: label || "Your render", ...size })
      added++
    }
    if (added) await saveJob(job)
    return added
      ? done(`${added} render${added === 1 ? "" : "s"} added. Tick them below to publish them. Any below 4K get their 4K file made after the client pays.`)
      : done("None of those files could be added. Use PNG, JPG, WebP or TIFF.", "bad")
  }

  if (action === "make-4k") {
    if (!isPaid(job)) return done("4K files are only made once the job is paid.", "bad")
    const before = job.previews.filter((p) => p.fourK).length
    const handed = await finishPaidJob(job.id)
    job = (await loadJob(job.id)) ?? job
    const made = job.previews.filter((p) => p.fourK).length - before
    const problems = [...(handed?.errors ?? [])]
    return done(
      `${made} 4K file(s) made.${handed ? ` ${handed.delivered} image(s) copied to Drive.` : ""}${problems.length ? ` Problems: ${problems.join(" | ")}` : ""}`,
      problems.length ? "warn" : "good"
    )
  }

  if (action === "drive") {
    if (!isPaid(job)) return done("Files go to Drive once the job is paid.", "bad")
    if (!driveConfigured()) return done("Google Drive isn't connected yet.", "bad")
    const r = await finishPaidJob(job.id)
    job = (await loadJob(job.id)) ?? job
    if (!r) return done(job.previews.every((p) => p.fourK) ? "Nothing to copy, or a copy is already running." : "The 4K files need to be made first.", "warn")
    return done(`${r.delivered} image(s) copied to Drive, ${r.removed} file(s) cleared from Vercel.${r.errors.length ? ` Problems: ${r.errors.join(" | ")}` : ""}`, r.errors.length ? "warn" : "good")
  }

  if (action === "status") {
    const s = String(form.get("status"))
    if (s === "paid" || s === "delivered") {
      job.status = s
      if (!job.paidAt) {
        job.paidAt = new Date().toISOString()
        job.paidVia = "manual"
        // Paid outside Stripe with no deposit before it: this is the order's first payment.
        if (!job.deposit?.paidAt) after(() => sendPurchase(job))
      }
      await saveJob(job)
      if (needsFourK(job) || needsHandover(job)) after(() => finishPaidJobQuietly(job.id))
    }
    return done(`Marked ${job.status}.${needsFourK(job) ? " The 4K files are being made now." : ""}`)
  }
  return done("Nothing changed.", "bad")
}
