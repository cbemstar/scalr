/**
 * Daily render storage tidy (Vercel Cron, see vercel.json): finishes any Google Drive handover
 * that didn't complete, moves plans and drafts of jobs paid over 30 days ago to Drive, archives
 * unpaid jobs left for 60 days, and recounts Vercel storage (emailing Karan past 70%). See
 * src/lib/v4/render-finish.ts. Vercel calls it with "Authorization: Bearer <CRON_SECRET>";
 * without CRON_SECRET set it never runs.
 */
import { NextResponse } from "next/server"

import { tidyRenders } from "@/lib/v4/render-finish"
import { blobConfigured, listJobs, safeEqual } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"
export const maxDuration = 300

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET || ""
  const auth = request.headers.get("authorization") || ""
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (!blobConfigured()) return NextResponse.json({ done: 0, reason: "no storage" })
  const { state, log } = await tidyRenders(await listJobs(1000))
  return NextResponse.json({ bytes: state.bytes, files: state.files, log })
}
