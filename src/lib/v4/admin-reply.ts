/**
 * How the admin's form handlers answer. The admin pages send forms with fetch and get JSON, shown
 * as a message without leaving the page. A form sent before the page's script has loaded still
 * works: it gets a redirect back to the page with the message in ?done=.
 */
import { NextResponse } from "next/server"

/** good: it worked · warn: it worked, but part of it needs a look · bad: nothing was changed. */
export type ReplyTone = "good" | "warn" | "bad"
export type AdminReply = { message: string; tone: ReplyTone; /** Open this page next. */ go?: string }

export const wantsJson = (request: Request) => (request.headers.get("accept") || "").includes("application/json")

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" }

/** `page` is the admin page the form is on. With `move`, the browser should open it (a new record). */
export function adminReply(request: Request, page: string, message: string, tone: ReplyTone = "good", move = false) {
  if (wantsJson(request)) {
    const body: AdminReply = { message, tone, ...(move ? { go: page } : {}) }
    return NextResponse.json(body, { status: tone === "bad" ? 422 : 200, headers: HEADERS })
  }
  const url = new URL(page, request.url)
  if (message) url.searchParams.set("done", message.slice(0, 400))
  return NextResponse.redirect(url, { status: 303, headers: HEADERS })
}

/** Not signed in, or no such record. A signed-out admin page is told so; anything else learns nothing. */
export const adminDeny = (request: Request, signedOut: boolean) =>
  wantsJson(request) && signedOut
    ? NextResponse.json({ message: "You're signed out, so nothing was changed.", tone: "bad", go: "/admin/sign-in" } satisfies AdminReply, { status: 401, headers: HEADERS })
    : NextResponse.json({ error: "Not found", message: "That record isn't there any more.", tone: "bad" }, { status: 404, headers: HEADERS })
