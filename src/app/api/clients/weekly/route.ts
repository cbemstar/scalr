/**
 * Monday update email (Vercel Cron, see vercel.json): for each welcomed client with Monday emails
 * on, emails the changes Karan logged that haven't been sent yet. Clients with nothing new get
 * nothing. Vercel calls it with "Authorization: Bearer <CRON_SECRET>"; without CRON_SECRET set it
 * never runs.
 */
import { NextResponse } from "next/server"

import { sendPendingUpdates } from "@/lib/v4/client-email"
import { listClients, saveClient } from "@/lib/v4/clients"
import { blobConfigured, safeEqual } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"
export const maxDuration = 120

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET || ""
  const auth = request.headers.get("authorization") || ""
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (!blobConfigured()) return NextResponse.json({ sent: 0, reason: "no storage" })

  const results: { id: string; sent: number }[] = []
  for (const c of await listClients()) {
    if (!c.weeklyEmails || !c.welcomeSentAt) continue
    const sent = await sendPendingUpdates(c)
    if (sent) {
      await saveClient(c)
      results.push({ id: c.id, sent })
    }
  }
  return NextResponse.json({ sent: results.length, results })
}
