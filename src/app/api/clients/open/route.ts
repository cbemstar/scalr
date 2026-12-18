/**
 * The link in a client's emails: /api/clients/open?c=<id>&k=<key>. Checks the key, keeps it in
 * an HttpOnly cookie for that client, and redirects to the clean dashboard URL, so the key never
 * sits in the page address where analytics, logs or referrers would see it.
 */
import { NextResponse } from "next/server"

import { clientDashboardPage, dashboardCookie, loadClient } from "@/lib/v4/clients"
import { safeEqual } from "@/lib/v4/renders"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const client = await loadClient(url.searchParams.get("c") || "")
  const key = url.searchParams.get("k") || ""
  if (!client || !safeEqual(key, client.key)) {
    return NextResponse.redirect(new URL("/", url), { status: 303 })
  }
  const res = NextResponse.redirect(new URL(clientDashboardPage(client.id), url), { status: 303 })
  res.cookies.set(dashboardCookie(client.id), key, {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  })
  res.headers.set("Referrer-Policy", "no-referrer")
  res.headers.set("Cache-Control", "no-store")
  res.headers.set("X-Robots-Tag", "noindex")
  return res
}
