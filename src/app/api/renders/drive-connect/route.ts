/**
 * GET /api/renders/drive-connect — admin only. Sends Karan to Google to allow the site access to
 * the files it creates in his Drive (drive.file). Google returns him to ./callback, which saves
 * the refresh token privately in Blob, so nobody has to copy a token into Vercel.
 */
import { randomBytes } from "node:crypto"
import { NextResponse } from "next/server"

import { isAdmin } from "@/lib/v4/admin-auth"
import { DRIVE_SCOPE, DRIVE_STATE_COOKIE, driveClientConfigured, driveRedirectUri } from "@/lib/v4/render-drive"
import { siteOrigin } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

export function GET(request: Request) {
  if (!isAdmin(request)) return NextResponse.redirect(new URL("/api/renders/admin", siteOrigin()), { status: 303 })
  if (!driveClientConfigured()) {
    return NextResponse.redirect(new URL("/api/renders/admin?drive=no-client", siteOrigin()), { status: 303 })
  }
  const state = randomBytes(24).toString("base64url")
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  auth.search = new URLSearchParams({
    client_id: process.env.GOOGLE_DRIVE_CLIENT_ID || "",
    redirect_uri: driveRedirectUri(siteOrigin()),
    response_type: "code",
    scope: DRIVE_SCOPE,
    access_type: "offline",
    // Always ask, so Google sends a refresh token even if access was allowed before.
    prompt: "consent",
    include_granted_scopes: "false",
    state,
  }).toString()
  const res = NextResponse.redirect(auth, { status: 303 })
  res.headers.set("Cache-Control", "no-store")
  res.cookies.set(DRIVE_STATE_COOKIE, state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/renders",
    maxAge: 600,
  })
  return res
}
