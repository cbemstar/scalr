/**
 * GET /api/renders/drive-connect/callback — Google sends Karan here after he allows (or refuses)
 * Drive access. Checks it's him and the same request, swaps the code for a refresh token, saves it
 * privately (never shown) and returns him to admin.
 */
import { NextResponse } from "next/server"

import { isAdmin } from "@/lib/v4/admin-auth"
import { DRIVE_SCOPE, DRIVE_STATE_COOKIE, driveRedirectUri, saveDriveToken } from "@/lib/v4/render-drive"
import { cookieFrom, safeEqual, siteOrigin } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

const back = (result: string) => {
  const res = NextResponse.redirect(new URL(`/api/renders/admin?drive=${result}`, siteOrigin()), { status: 303 })
  res.headers.set("Cache-Control", "no-store")
  res.cookies.set(DRIVE_STATE_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/api/renders", maxAge: 0 })
  return res
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return back("signed-out")
  const url = new URL(request.url)
  const state = url.searchParams.get("state") || ""
  const expected = cookieFrom(request, DRIVE_STATE_COOKIE)
  if (!state || !expected || !safeEqual(state, expected)) return back("expired")
  if (url.searchParams.get("error")) return back("refused")
  const granted = (url.searchParams.get("scope") || "").split(" ")
  if (!granted.includes(DRIVE_SCOPE)) return back("no-permission")
  const code = url.searchParams.get("code") || ""
  if (!code) return back("failed")

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_DRIVE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || "",
      redirect_uri: driveRedirectUri(siteOrigin()),
      grant_type: "authorization_code",
    }),
  })
  const body = (await res.json().catch(() => ({}))) as { refresh_token?: string; error?: string }
  if (!res.ok || !body.refresh_token) {
    console.error("Drive connect failed", res.status, body.error || "no refresh token")
    return back("failed")
  }
  await saveDriveToken(body.refresh_token)
  return back("connected")
}
