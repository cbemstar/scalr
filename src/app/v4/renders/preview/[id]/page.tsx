/**
 * /renders/preview/<id> — a client's private review page: Karan's message, the watermarked
 * previews he published, comments per image, approval, Stripe checkout and, once paid, the
 * full-resolution downloads. Not indexed; without the job's key cookie it's a 404.
 *
 * The key arrives as an HttpOnly cookie set by /api/renders/open (the emailed link), so it never
 * sits in this page's URL where analytics would record it. Older ?k= links go through
 * /api/renders/open first.
 *
 * Back from Stripe (?session_id=…), the page reads that session from Stripe and marks the job
 * paid only if Stripe says it's paid for this job and amount. The webhook does the same, so
 * whichever comes first unlocks the files.
 */
import type { Metadata } from "next"
import { after } from "next/server"
import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { MetaPurchase } from "@/components/meta/meta-purchase"
import { Button } from "@/components/v4/button"
import { RendersReviewBoard } from "@/components/v4/renders/review-board"
import { BracketLabel } from "@/components/v4/section-intro"
import { StripeBadge } from "@/components/v4/stripe-badge"
import { rendersPreviewHref, rendersPreviewPage } from "@/content/v4/renders"
import { needsFourK } from "@/lib/v4/render-4k"
import { driveFolderUrl, loadDriveToken, needsHandover } from "@/lib/v4/render-drive"
import { finishPaidJobQuietly } from "@/lib/v4/render-finish"
import { freshPurchase } from "@/lib/v4/render-purchase"
import { confirmSession, retrieveSession, stripeConfigured, stripeTestMode } from "@/lib/v4/render-stripe"
import { balanceDue, depositPaid, FOUR_K_LONG_EDGE, firstName, formatNzd, isPaid, loadJob, previewCookie, safeEqual, type RenderImage, type RenderJob } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Your render previews | Scalr" },
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ k?: string; session_id?: string; checkout?: string }>
}

const NOTICES: Record<string, string> = {
  processing: "Stripe is still confirming your payment. Refresh this page in a minute and your downloads will be here.",
  cancelled: "Checkout was cancelled, so nothing was charged. You can pay whenever you're ready.",
  error: "Stripe checkout didn't open. Try again in a moment, or reply to Karan's email.",
  unavailable: "Online payment isn't open for these renders yet. Karan will send the payment details.",
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

async function confirmReturn(job: RenderJob, sessionId: string) {
  if (isPaid(job) || !stripeConfigured()) return isPaid(job)
  try {
    const session = await retrieveSession(sessionId)
    if ((session.metadata?.job_id || session.client_reference_id) !== job.id) return false
    const { job: updated } = await confirmSession(session)
    if (session.metadata?.kind === "deposit") return Boolean(updated?.deposit?.paidAt)
    return Boolean(updated && isPaid(updated))
  } catch (err) {
    console.error("Render checkout return error", err)
    return false
  }
}

export default async function RenderPreviewPage({ params, searchParams }: Props) {
  const { id } = await params
  const { k, session_id, checkout } = await searchParams
  if (k && /^[0-9]{8}-[0-9a-f]{8}$/.test(id)) redirect(rendersPreviewHref(id, k))
  const key = (await cookies()).get(previewCookie(id))?.value || ""
  const job = await loadJob(id)
  if (!job || !safeEqual(key, job.key) || (job.previews.length === 0 && !job.deposit)) notFound()

  if (session_id) {
    const paid = await confirmReturn(job, session_id)
    redirect(`${rendersPreviewPage(job.id)}${paid ? "?checkout=paid" : "?checkout=processing"}`)
  }

  const paid = isPaid(job)
  const purchase = checkout === "paid" ? freshPurchase(job) : null
  const deposit = job.deposit
  const depositDue = Boolean(deposit && !deposit.paidAt && !paid)
  const canPay = stripeConfigured()
  // "&paid=1" gives the unwatermarked view its own address, so a cached watermarked copy isn't shown.
  const src = (i: number, full = false) => `/api/renders/file?job=${job.id}&i=${i}${full ? "&full=1" : paid ? "&paid=1" : ""}`
  // A paid job whose 4K files or Drive handover aren't finished (say the webhook timed out) carries on here.
  if (paid) await loadDriveToken()
  if (paid && (needsFourK(job) || needsHandover(job))) after(() => finishPaidJobQuietly(job.id))
  // Once every image is in Drive, the client can also open the whole Delivery folder.
  const driveUrl =
    paid && job.drive?.deliveryFolderId && job.previews.every((p) => p.delivery) ? driveFolderUrl(job.drive.deliveryFolderId) : null
  const isFourK = (p: RenderImage) =>
    Boolean(p.fourK) || Boolean(p.width && p.height && Math.max(p.width, p.height) >= FOUR_K_LONG_EDGE)
  const fourKPending = paid && job.previews.some((p) => !isFourK(p))
  const first = firstName(job.client.name)
  const notice = !paid && checkout ? NOTICES[checkout] : undefined

  return (
    <div className="sk-container pt-[124px] pb-16 min-[810px]:pt-[150px]">
      {purchase ? <MetaPurchase {...purchase} /> : null}
      <div className="flex flex-col gap-6">
        <BracketLabel>{paid ? "Your renders" : "Review"}</BracketLabel>
        <h1 className="sk-h1 max-w-[900px]">
          {paid
            ? `Thanks ${first}, your files are ready`
            : job.previews.length === 0
              ? depositDue
                ? `${first}, let's get your renders started`
                : `Thanks ${first}, your renders are under way`
              : `${first}, here are your render previews`}
        </h1>
        {job.message && !paid && job.previews.length > 0 ? <p className="sk-lead max-w-[760px] text-sk-muted">{job.message}</p> : null}
        {notice ? (
          <p role="status" className="sk-body max-w-[760px] rounded-sk-panel bg-sk-note px-5 py-4 text-sk-ink">
            {notice}
          </p>
        ) : null}
      </div>

      {depositDue && deposit ? (
        <section aria-labelledby="deposit-title" className="mt-10 max-w-[760px] rounded-sk-panel bg-sk-ink p-6 text-sk-paper min-[810px]:p-8">
          <h2 id="deposit-title" className="sk-h4">
            Pay the {formatNzd(deposit.amount)} deposit to start
          </h2>
          <p className="sk-body mt-3 text-sk-muted-dark">
            I start on your renders as soon as the deposit is in. The balance{job.amount ? ` of ${formatNzd(job.amount - deposit.amount)}` : ""} is due when you approve the previews.
          </p>
          {canPay ? (
            <form method="post" action={`/api/renders/checkout?job=${job.id}&kind=deposit`} className="mt-5 flex flex-col gap-3 min-[810px]:max-w-[360px]">
              <Button type="submit" variant="light" label={`Pay deposit ${formatNzd(deposit.amount)}`} block className="justify-center" />
              <StripeBadge tone="dark" />
              {stripeTestMode() ? <p className="sk-small text-sk-muted-dark">Test mode: no real money is taken.</p> : null}
            </form>
          ) : (
            <p className="sk-body mt-4">Karan will send you the payment details shortly.</p>
          )}
          <p className="sk-small mt-4 text-sk-muted-dark">
            Secure card payment by Stripe. See the <a href="/renders/terms" className="underline">render terms</a>.
          </p>
        </section>
      ) : deposit?.paidAt && job.previews.length === 0 ? (
        <p role="status" className="sk-body mt-10 max-w-[760px] rounded-sk-panel bg-sk-surface px-5 py-4">
          Deposit of {formatNzd(deposit.amount)} received, thank you. Your previews will appear here, and I&apos;ll email you when they&apos;re ready.
        </p>
      ) : null}

      {job.previews.length > 0 ? <RendersReviewBoard
        jobId={job.id}
        clientName={first}
        images={job.previews.map((p, i) => ({
          key: p.pathname,
          label: p.label,
          src: src(i),
          full: `${src(i, true)}&size=4k`,
          fullLabel: isFourK(p) ? "Download 4K" : "Download full size",
          smaller: [
            { label: "Full HD", href: `${src(i, true)}&size=hd` },
            { label: "Web", href: `${src(i, true)}&size=web` },
          ],
        }))}
        fourKPending={fourKPending}
        driveUrl={driveUrl}
        comments={(job.comments ?? []).map((c) => ({ id: c.id, when: when(c.at), from: c.from, image: c.image, text: c.text }))}
        approved={Boolean(job.approvedAt)}
        paid={paid}
        priceLabel={balanceDue(job) ? formatNzd(balanceDue(job)!) : null}
        depositNote={depositPaid(job) ? `${formatNzd(depositPaid(job))} deposit already paid` : null}
        canCheckout={stripeConfigured() && Boolean(balanceDue(job))}
        fallbackPayUrl={job.paymentUrl ?? null}
        testMode={stripeTestMode()}
      /> : null}
    </div>
  )
}
