/**
 * Sign-in for Karan's admin pages (/api/renders/admin and /api/clients/admin), with nothing to
 * remember: the sign-in page has one button that emails a link to Karan's inbox
 * (RENDERS_TO_EMAIL, the same inbox that gets new render jobs). The link works for 15 minutes
 * and signs that browser in to both admins for 90 days.
 *
 * Links and the sign-in cookie are signed with RENDER_ADMIN_TOKEN (server-only, never typed).
 * The cookie holds a value derived from it, so rotating that token signs every browser out.
 */
import { createHmac, randomBytes } from "node:crypto"

import { put } from "@vercel/blob"
import { NextResponse } from "next/server"

import { CLIENTS_ADMIN_COOKIE } from "@/lib/v4/clients"
import { brandEmail } from "@/lib/v4/render-email"
import { ADMIN_COOKIE, blobConfigured, cookieFrom, esc, readPrivateBlob, safeEqual, sendEmail, siteOrigin } from "@/lib/v4/renders"

export const ADMIN_SESSION_COOKIE = "scalr_admin"
const SESSION_DAYS = 90
const LINK_MINUTES = 15
/** At most one sign-in email a minute, so the button can't flood the inbox. */
const RESEND_SECONDS = 60
const THROTTLE_PATH = "admin/last-signin-email.json"

/** Admin pages a sign-in link may return to. */
const RETURN_PATHS = ["/api/clients/admin", "/api/renders/admin"]

const secret = () => process.env.RENDER_ADMIN_TOKEN || ""
const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url")
const sessionValue = () => sign("scalr-admin-session-v2")

/** The inbox that gets sign-in links: Karan's own, never anything typed on the page. */
export const adminInbox = () => process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || ""

/** True for a browser signed in to the admin. */
export function isAdmin(request: Request) {
  return isAdminCookies((name) => cookieFrom(request, name))
}

/** The same check from a page, given a way to read a cookie by name (next/headers cookies()). */
export function isAdminCookies(get: (name: string) => string) {
  if (!secret()) return false
  if (safeEqual(get(ADMIN_SESSION_COOKIE), sessionValue())) return true
  // Sign-ins made with the old secret link stay valid until they expire.
  return safeEqual(get(ADMIN_COOKIE), secret()) || safeEqual(get(CLIENTS_ADMIN_COOKIE), secret())
}

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Robots-Tag": "noindex",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
}

/** "k••••@gmail.com", so the page shows where the link goes without showing the address. */
const masked = (email: string) => {
  const [user, domain] = email.split("@")
  return user && domain ? `${user[0]}${"•".repeat(Math.max(user.length - 1, 3))}@${domain}` : "your inbox"
}

/** The sign-in page: one button. */
export function loginPage(action: string, title: string, notice = "", status = 200) {
  const inbox = adminInbox()
  const body = `<!doctype html><html lang="en"><head><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in | ${esc(title)}</title>
<style>
:root{--ink:#111212;--bg:#f5f5f5;--muted:#636363;--note:#fdebb4;--sans:"Plus Jakarta Sans",-apple-system,"Segoe UI",sans-serif;--mono:"DM Mono",ui-monospace,monospace}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:400 15px/1.55 var(--sans);padding:20px}
form{width:100%;max-width:400px;background:#fff;border-radius:24px;padding:32px}
.brand{font:600 28px/1 var(--sans);letter-spacing:-.02em;margin:0 0 6px}.label{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 20px}
p{margin:0 0 8px}.muted{color:var(--muted);font-size:14px}
button{width:100%;min-height:52px;margin-top:16px;background:var(--ink);color:#fff;border:0;border-radius:12px;font:500 13px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
.notice{background:var(--note);border-radius:12px;padding:12px 14px;margin:0 0 12px;font-weight:500}
</style></head><body>
<form method="post" action="${esc(action)}"><input type="hidden" name="action" value="send-link">
<p class="brand">Scalr</p><p class="label">${esc(title)}</p>
${notice ? `<p class="notice" role="status">${esc(notice)}</p>` : ""}
${inbox ? `<p>I'll email a sign-in link to ${esc(masked(inbox))}.</p><p class="muted">It works for ${LINK_MINUTES} minutes and keeps this browser signed in for ${SESSION_DAYS} days.</p><button type="submit">Email me a sign-in link</button>` : `<p>Sign-in isn't set up on this deployment yet.</p>`}
</form></body></html>`
  return new NextResponse(body, { status, headers: HEADERS })
}

/** Emails Karan a sign-in link for the admin page the button was pressed on. */
export async function sendSignInLink(request: Request, title: string) {
  const url = new URL(request.url)
  const back = url.pathname
  const inbox = adminInbox()
  if (!secret() || !inbox || !RETURN_PATHS.includes(back)) return loginPage(back, title, "Sign-in isn't set up on this deployment.", 503)

  if (blobConfigured()) {
    const last = await readPrivateBlob(THROTTLE_PATH).catch(() => null)
    const at = last ? Number(JSON.parse(last.bytes.toString("utf8")).at) : 0
    if (Date.now() - at < RESEND_SECONDS * 1000) return loginPage(back, title, "A link is already on its way. Check your inbox.")
    await put(THROTTLE_PATH, JSON.stringify({ at: Date.now() }), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    })
  }

  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + LINK_MINUTES * 60_000, to: back, n: randomBytes(6).toString("hex") })).toString("base64url")
  const link = `${siteOrigin()}/api/admin/signin?t=${payload}.${sign(payload)}`
  const ok = await sendEmail({
    to: inbox,
    subject: `Sign in to ${title}`,
    text: `Here's your sign-in link for ${title}. It works for ${LINK_MINUTES} minutes:\n\n${link}\n\nIf you didn't ask for this, ignore it and nothing happens.`,
    html: brandEmail({
      label: "Admin sign-in",
      title: `Sign in to ${title}`,
      paragraphs: [`This link works for ${LINK_MINUTES} minutes and signs that browser in for ${SESSION_DAYS} days.`],
      cta: { href: link, label: "Sign in" },
      note: "If you didn't ask for this, ignore it and nothing happens.",
      footer: { href: siteOrigin(), label: "scalr.co.nz" },
    }),
  })
  return loginPage(back, title, ok ? "Sign-in link sent. Check your inbox." : "The email didn't send. Try again in a minute.")
}

/** /api/admin/signin?t=…: checks the emailed link, sets the cookie and opens the admin. */
export function completeSignIn(request: Request) {
  const url = new URL(request.url)
  const [payload = "", sig = ""] = (url.searchParams.get("t") || "").split(".")
  let to = "/api/clients/admin"
  let valid = false
  if (secret() && payload && safeEqual(sig, sign(payload))) {
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: number; to: string }
      if (RETURN_PATHS.includes(data.to)) to = data.to
      valid = Date.now() < data.exp
    } catch {
      valid = false
    }
  }
  if (!valid) {
    return loginPage(to, to.includes("renders") ? "Renders admin" : "Client dashboards", "That link has expired or isn't valid. Send a new one.", 401)
  }
  const res = NextResponse.redirect(new URL(to, url), { status: 303 })
  res.cookies.set(ADMIN_SESSION_COOKIE, sessionValue(), {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  })
  res.headers.set("Referrer-Policy", "no-referrer")
  res.headers.set("Cache-Control", "no-store")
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
