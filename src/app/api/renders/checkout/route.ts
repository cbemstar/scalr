/**
 * POST /api/renders/checkout?job=<id> — the client's "Pay" button. Checks the key cookie, that
 * the previews are approved and priced, then sends the client to a Stripe Checkout Session.
 * Paying here unlocks nothing by itself: the webhook (or a read of the session from Stripe when
 * the client comes back) marks the job paid.
 */
import { NextResponse } from "next/server"

import { rendersPreviewPage } from "@/content/v4/renders"
import { createCheckout, stripeConfigured } from "@/lib/v4/render-stripe"
import { cookieFrom, isPaid, loadJob, previewCookie, safeEqual, saveJob } from "@/lib/v4/renders"

export async function POST(request: Request) {
  const url = new URL(request.url)
  const job = await loadJob(url.searchParams.get("job") || "")
  if (!job || !safeEqual(cookieFrom(request, previewCookie(job.id)), job.key)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  const back = (q: string) => NextResponse.redirect(new URL(`${rendersPreviewPage(job.id)}${q}`, url), { status: 303 })
  if (isPaid(job)) return back("")
  if (!job.approvedAt || !job.amount || job.amount < 100 || !stripeConfigured()) return back("?checkout=unavailable")
  try {
    const session = await createCheckout(job)
    job.checkoutSessionId = session.id
    await saveJob(job)
    const res = NextResponse.redirect(session.url!, { status: 303 })
    res.headers.set("Cache-Control", "no-store")
    return res
  } catch (err) {
    console.error("Render checkout error", err)
    return back("?checkout=error")
  }
}
