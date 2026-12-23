/**
 * Stripe webhook for render payments. In Stripe: Developers → Webhooks → add endpoint
 * https://www.scalr.co.nz/api/renders/stripe-webhook with the events checkout.session.completed
 * and checkout.session.async_payment_succeeded, then put its signing secret in
 * STRIPE_WEBHOOK_SECRET. Unsigned or mismatched calls get a 400 and change nothing.
 */
import { after, NextResponse } from "next/server"

import { makeFourK } from "@/lib/v4/render-4k"
import { confirmSession, verifyWebhook } from "@/lib/v4/render-stripe"
import { isPaid } from "@/lib/v4/renders"

export const maxDuration = 300

export async function POST(request: Request) {
  const body = await request.text()
  const event = verifyWebhook(body, request.headers.get("stripe-signature"))
  if (!event) return NextResponse.json({ error: "Bad signature" }, { status: 400 })
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object
    if (session.metadata?.job_id) {
      try {
        const { job } = await confirmSession(session, { notify: true })
        // Paid: make the 4K files now, after Stripe has its answer.
        if (job && isPaid(job) && session.metadata?.kind !== "deposit") after(() => makeFourK(job.id).catch((err) => console.error("Render 4K error", err)))
      } catch (err) {
        console.error("Render webhook error", event.id, err)
        // A 500 makes Stripe retry later.
        return NextResponse.json({ error: "Could not record payment" }, { status: 500 })
      }
    }
  }
  return NextResponse.json({ received: true })
}
