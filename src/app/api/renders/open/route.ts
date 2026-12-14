/**
 * The link in a client's "previews ready" email: /api/renders/open?job=<id>&k=<key>.
 * Checks the key, stores it in an HttpOnly cookie for that job, and redirects to the clean
 * preview URL. The key then never appears in the page URL, so analytics, logs and referrers
 * never see it.
 */
import { NextResponse } from "next/server"

import { rendersPreviewPage, rendersRoute } from "@/content/v4/renders"
import { loadJob, previewCookie, safeEqual } from "@/lib/v4/renders"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const job = await loadJob(url.searchParams.get("job") || "")
  const key = url.searchParams.get("k") || ""
  if (!job || !safeEqual(key, job.key)) {
    return NextResponse.redirect(new URL(rendersRoute, url), { status: 303 })
  }
  const res = NextResponse.redirect(new URL(rendersPreviewPage(job.id), url), { status: 303 })
  res.cookies.set(previewCookie(job.id), key, {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  })
  res.headers.set("Referrer-Policy", "no-referrer")
  res.headers.set("Cache-Control", "no-store")
  res.headers.set("X-Robots-Tag", "noindex")
  return res
}
