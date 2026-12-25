/**
 * Sign-in for Karan's admin (/admin), with nothing to remember: the sign-in page has one button
 * that emails a link to Karan's inbox (RENDERS_TO_EMAIL, the same inbox that gets new render
 * jobs). The link works for 15 minutes and signs that browser in for 90 days.
 *
 * Links and the sign-in cookie are signed with RENDER_ADMIN_TOKEN (server-only, never typed).
 * The cookie holds a value derived from it, so rotating that token signs every browser out.
 */
import { createHmac, randomBytes } from "node:crypto"

import { put } from "@vercel/blob"
import { NextResponse } from "next/server"

import { CLIENTS_ADMIN_COOKIE } from "@/lib/v4/clients"
import { brandEmail } from "@/lib/v4/render-email"
import { ADMIN_COOKIE, blobConfigured, cookieFrom, readPrivateBlob, safeEqual, sendEmail, siteOrigin } from "@/lib/v4/renders"

export const ADMIN_SESSION_COOKIE = "scalr_admin"
export const SESSION_DAYS = 90
export const LINK_MINUTES = 15
/** At most one sign-in email a minute, so the button can't flood the inbox. */
const RESEND_SECONDS = 60
const THROTTLE_PATH = "admin/last-signin-email.json"

/** Admin pages a sign-in link may return to. Anything else goes to the first page. */
const RETURN_PATH = /^\/admin(?:\/storage|\/(?:renders|clients)(?:\/[0-9]{8}-[0-9a-f]{8})?)?$/
export const safeReturn = (to: string) => (RETURN_PATH.test(to) ? to : "/admin")

/** The name the sign-in email uses, as it always has: one for each half of the admin. */
const emailTitle = (to: string) => (to.startsWith("/admin/renders") ? "Renders admin" : "Client dashboards")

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

const NO_TRACE = { "X-Robots-Tag": "noindex", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }

/** "k••••@gmail.com", so the page shows where the link goes without showing the address. */
export const maskedInbox = () => {
  const [user, domain] = adminInbox().split("@")
  return user && domain ? `${user[0]}${"•".repeat(Math.max(user.length - 1, 3))}@${domain}` : ""
}

/** What the sign-in page says after its button is pressed, or after a link that didn't work. */
export type SignInState = "sent" | "waiting" | "failed" | "off" | "expired"

const signInPage = (request: Request, to: string, state: SignInState) =>
  NextResponse.redirect(new URL(`/admin/sign-in?state=${state}&to=${encodeURIComponent(safeReturn(to))}`, request.url), {
    status: 303,
    headers: NO_TRACE,
  })

/** The session cookie for a browser that has just proved it's Karan's. */
function setSession(res: NextResponse, request: Request) {
  res.cookies.set(ADMIN_SESSION_COOKIE, sessionValue(), {
    httpOnly: true,
    secure: new URL(request.url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  })
}

/**
 * Opens an admin page from one of the older /api addresses. A browser still signed in with an
 * older cookie, which only those addresses can see, gets the current one on the way.
 */
export function openAdmin(request: Request, to: string) {
  const res = NextResponse.redirect(new URL(to, request.url), { status: 303, headers: NO_TRACE })
  if (isAdmin(request) && !safeEqual(cookieFrom(request, ADMIN_SESSION_COOKIE), sessionValue())) setSession(res, request)
  return res
}

/** Emails Karan a sign-in link that opens the admin page he was going to. */
export async function sendSignInLink(request: Request, page: string) {
  const to = safeReturn(page)
  const title = emailTitle(to)
  const inbox = adminInbox()
  if (!secret() || !inbox) return signInPage(request, to, "off")

  if (blobConfigured()) {
    const last = await readPrivateBlob(THROTTLE_PATH).catch(() => null)
    const at = last ? Number(JSON.parse(last.bytes.toString("utf8")).at) : 0
    if (Date.now() - at < RESEND_SECONDS * 1000) return signInPage(request, to, "waiting")
    await put(THROTTLE_PATH, JSON.stringify({ at: Date.now() }), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    })
  }

  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + LINK_MINUTES * 60_000, to, n: randomBytes(6).toString("hex") })).toString("base64url")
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
  return signInPage(request, to, ok ? "sent" : "failed")
}

/** /api/admin/signin?t=…: checks the emailed link, sets the cookie and opens the admin. */
export function completeSignIn(request: Request) {
  const [payload = "", sig = ""] = (new URL(request.url).searchParams.get("t") || "").split(".")
  let to = "/admin"
  let valid = false
  if (secret() && payload && safeEqual(sig, sign(payload))) {
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: number; to: string }
      to = safeReturn(data.to)
      valid = Date.now() < data.exp
    } catch {
      valid = false
    }
  }
  if (!valid) return signInPage(request, to, "expired")
  const res = NextResponse.redirect(new URL(to, request.url), { status: 303, headers: NO_TRACE })
  setSession(res, request)
  return res
}

/** Signs this browser out. */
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
