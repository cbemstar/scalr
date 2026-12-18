/**
 * Sign-in for Karan's admin pages (/api/renders/admin and /api/clients/admin): a password form
 * instead of a secret link. The password is ADMIN_PASSWORD in Vercel; until that's set, the old
 * RENDER_ADMIN_TOKEN works as the password. Signing in sets one HttpOnly cookie for both admins.
 * The cookie holds a value derived from the password, never the password itself, so changing the
 * password signs everyone out.
 */
import { createHmac } from "node:crypto"

import { NextResponse } from "next/server"

import { CLIENTS_ADMIN_COOKIE } from "@/lib/v4/clients"
import { ADMIN_COOKIE, cookieFrom, esc, safeEqual } from "@/lib/v4/renders"

export const ADMIN_SESSION_COOKIE = "scalr_admin"
const SESSION_DAYS = 30

export const adminPassword = () => process.env.ADMIN_PASSWORD || process.env.RENDER_ADMIN_TOKEN || ""

const sessionValue = () => createHmac("sha256", adminPassword()).update("scalr-admin-session-v1").digest("base64url")

/** True for a browser signed in to the admin (new password sign-in, or an older token cookie). */
export function isAdmin(request: Request) {
  if (!adminPassword()) return false
  if (safeEqual(cookieFrom(request, ADMIN_SESSION_COOKIE), sessionValue())) return true
  // Sign-ins made with the old secret link stay valid until they expire.
  const token = process.env.RENDER_ADMIN_TOKEN || ""
  return Boolean(token) && (safeEqual(cookieFrom(request, ADMIN_COOKIE), token) || safeEqual(cookieFrom(request, CLIENTS_ADMIN_COOKIE), token))
}

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Robots-Tag": "noindex",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
}

/** The sign-in form, posting back to the admin page it's shown on. */
export function loginPage(action: string, title: string, error = "", status = 200) {
  const body = `<!doctype html><html lang="en"><head><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in | ${esc(title)}</title>
<style>
:root{--ink:#111212;--bg:#f5f5f5;--line:#d9d9d9;--muted:#636363;--navy:#4a5f86;--note:#fdebb4;--sans:"Plus Jakarta Sans",-apple-system,"Segoe UI",sans-serif;--mono:"DM Mono",ui-monospace,monospace}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:400 15px/1.55 var(--sans);padding:20px}
form{width:100%;max-width:400px;background:#fff;border-radius:24px;padding:32px}
.brand{font:600 28px/1 var(--sans);letter-spacing:-.02em;margin:0 0 6px}.label{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 24px}
label{display:block;font-weight:600;margin:0 0 6px}input{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit}input:focus{outline:2px solid var(--navy);outline-offset:1px}
button{width:100%;min-height:48px;margin-top:16px;background:var(--ink);color:#fff;border:0;border-radius:12px;font:500 13px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
.error{background:#fde2e2;color:#8a1c1c;border-radius:12px;padding:12px 14px;margin:0 0 16px;font-weight:500}
</style></head><body>
<form method="post" action="${esc(action)}"><input type="hidden" name="action" value="login">
<p class="brand">Scalr</p><p class="label">${esc(title)}</p>
${error ? `<p class="error" role="alert">${esc(error)}</p>` : ""}
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Sign in</button></form></body></html>`
  return new NextResponse(body, { status, headers: HEADERS })
}

/** Checks the password from the sign-in form; on success sets the cookie and reloads the page. */
export async function handleLogin(request: Request, form: FormData, title: string) {
  const url = new URL(request.url)
  const password = String(form.get("password") || "")
  if (!adminPassword() || !safeEqual(password, adminPassword())) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 1200))
    return loginPage(url.pathname + url.search, title, "That password didn't work.", 401)
  }
  const res = NextResponse.redirect(url, { status: 303 })
  res.cookies.set(ADMIN_SESSION_COOKIE, sessionValue(), {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  })
  res.headers.set("Referrer-Policy", "no-referrer")
  return res
}

/** Signs out of both admins. */
export function logout(request: Request, to: string) {
  const res = NextResponse.redirect(new URL(to, request.url), { status: 303 })
  for (const [name, path] of [
    [ADMIN_SESSION_COOKIE, "/"],
    [ADMIN_COOKIE, "/api/renders"],
    [CLIENTS_ADMIN_COOKIE, "/api/clients"],
  ])
    res.cookies.set(name, "", { path, maxAge: 0 })
  return res
}
