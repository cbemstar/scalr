/**
 * A paid render order as Meta counts it: one Purchase per order, at the first payment that goes
 * through (the deposit on Builder and Developer packs, the full price on Single home), for the
 * order's whole price in NZD. The balance is the same order, so it isn't sent again.
 *
 * Null for orders from people who didn't say yes to the ads notice, and for Karan's $1 payment
 * test, which never goes through the order form.
 */
import { createHash } from "node:crypto"

import { sendMetaEvent } from "@/lib/meta/capi"

import { siteOrigin, type RenderJob } from "./renders"

export function purchaseOf(job: RenderJob) {
  const at = job.deposit?.paidAt ?? job.paidAt
  const cents = job.amount ?? job.payment?.amount
  if (!job.meta || !at || !cents) return null
  const stripeTest = (job.deposit?.paidAt ? job.deposit.livemode : job.payment?.livemode) === false
  if (stripeTest && process.env.VERCEL_ENV === "production") return null
  // A hash, so Meta never sees the job's own id.
  const eventId = createHash("sha256").update(`purchase:${job.id}`).digest("hex").slice(0, 32)
  return { eventId, value: cents / 100, at }
}

/** The server copy. The caller makes sure it's the order's first payment. */
export async function sendPurchase(job: RenderJob) {
  const p = purchaseOf(job)
  if (!p || !job.meta) return
  await sendMetaEvent({
    name: "Purchase",
    eventId: p.eventId,
    at: new Date(p.at),
    url: `${siteOrigin()}/renders`,
    email: job.client.email,
    userAgent: job.meta.userAgent,
    fbp: job.meta.fbp,
    fbc: job.meta.fbc,
    custom: { content_name: "renders", currency: "NZD", value: p.value, order_id: p.eventId },
  })
}

/** For the client's page just after Stripe sends them back; null on any later visit. */
export function freshPurchase(job: RenderJob, now = Date.now()) {
  const p = purchaseOf(job)
  return p && now - +new Date(p.at) < 60 * 60 * 1000 ? { eventId: p.eventId, value: p.value } : null
}
