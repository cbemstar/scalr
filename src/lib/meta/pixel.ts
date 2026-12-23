/**
 * The browser half of Meta conversion tracking. Every function here does nothing until the
 * visitor has said yes (lib/cookie-choice.ts).
 *
 * Meta's own extras are switched off on purpose:
 * - autoConfig, which would send button text and page details (file names appear in both on the
 *   upload form);
 * - page views on every address change, which would include clients' private pages.
 * So Meta receives only what this file sends.
 */
import { cookieChoice } from "../cookie-choice"
import { eventName, isPrivatePath, META_PIXEL_ID, type LeadForm, type MetaMatch } from "./shared"

type Fbq = {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[]
  push: Fbq
  loaded: boolean
  version: string
  disablePushState?: boolean
}

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

const isLive = () => /^(www\.)?scalr\.co\.nz$/.test(window.location.hostname)

const cookie = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1]

/** Meta sets its cookies on the widest domain it can, so clear every level. */
function clearMetaCookies() {
  const parts = window.location.hostname.split(".")
  for (const name of ["_fbp", "_fbc"]) {
    document.cookie = `${name}=; Max-Age=0; path=/`
    for (let i = 0; i < parts.length - 1; i++) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${parts.slice(i).join(".")}`
  }
}

/** The ad click id from the landing address, held in memory only in case the yes comes a page later. */
let click: { id: string; at: number } | null = null

export function rememberAdClick() {
  const id = new URLSearchParams(window.location.search).get("fbclid")
  if (id && id !== click?.id) click = { id, at: Date.now() }
}

let loaded = false
let paused = false

function load() {
  if (loaded) return
  loaded = true
  if (click && !cookie("_fbc")) {
    const domain = isLive() ? "; domain=.scalr.co.nz" : ""
    document.cookie = `_fbc=fb.1.${click.at}.${click.id}; Max-Age=${90 * 24 * 60 * 60}; path=/; SameSite=Lax${domain}`
  }
  if (!window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue.push(args)
    } as Fbq
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = "2.0"
    fbq.queue = []
    window.fbq = fbq
    window._fbq ??= fbq
    const script = document.createElement("script")
    script.async = true
    script.src = "https://connect.facebook.net/en_US/fbevents.js"
    document.head.appendChild(script)
  }
  window.fbq.disablePushState = true
  window.fbq("set", "autoConfig", "false", META_PIXEL_ID)
  window.fbq("init", META_PIXEL_ID)
}

function send(name: string, params: Record<string, string | number>, eventId?: string) {
  const live = isLive()
  window.fbq?.(live ? "trackSingle" : "trackSingleCustom", META_PIXEL_ID, eventName(name, live), params, ...(eventId ? [{ eventID: eventId }] : []))
}

let lastPath: string | null = null

/** One page view per page, on public pages only. */
export function metaPageView(path: string) {
  if (path === lastPath) return
  if (isPrivatePath(path)) {
    lastPath = path
    return
  }
  if (cookieChoice() !== "granted") return
  lastPath = path
  load()
  if (paused) window.fbq?.("consent", "grant")
  paused = false
  send("PageView", {})
}

/** The visitor changed their mind: stop sending and remove Meta's cookies. */
export function stopMeta() {
  if (loaded) window.fbq?.("consent", "revoke")
  paused = loaded
  lastPath = null
  clearMetaCookies()
}

/** Call before posting a form; goes in the request as `meta`. Undefined without a yes. */
export function metaMatch(): MetaMatch | undefined {
  try {
    if (cookieChoice() !== "granted" || isPrivatePath(window.location.pathname)) return undefined
    return {
      eventId: crypto.randomUUID(),
      url: window.location.origin + window.location.pathname,
      fbp: cookie("_fbp"),
      fbc: cookie("_fbc"),
    }
  } catch {
    return undefined
  }
}

/** An enquiry the server has accepted. `match` is what went with the request. */
export function metaLead(form: LeadForm, match: MetaMatch | undefined) {
  if (!match || cookieChoice() !== "granted") return
  try {
    load()
    send("Lead", { content_name: form }, match.eventId)
  } catch {
    // never let tracking break the page
  }
}

const SENT_KEY = "scalr_meta_purchase"

/**
 * A paid render order, sent when the client comes back from Stripe to their private page. The
 * pixel doesn't load there, so this is a single image request to Meta carrying the amount and
 * nothing about the page: the address given is the public /renders page, and the browser sends no
 * referrer from private pages (next.config.ts).
 */
export function metaPurchase(p: { eventId: string; value: number }) {
  if (cookieChoice() !== "granted") return
  try {
    if (localStorage.getItem(SENT_KEY) === p.eventId) return
    localStorage.setItem(SENT_KEY, p.eventId)
  } catch {
    // Storage blocked: Meta drops a second copy with the same event id.
  }
  const q = new URLSearchParams({
    id: META_PIXEL_ID,
    ev: eventName("Purchase", isLive()),
    dl: `${window.location.origin}/renders`,
    ts: String(Date.now()),
    eid: p.eventId,
    "cd[content_name]": "renders",
    "cd[currency]": "NZD",
    "cd[value]": p.value.toFixed(2),
    "cd[order_id]": p.eventId,
  })
  const fbp = cookie("_fbp")
  const fbc = cookie("_fbc")
  if (fbp) q.set("fbp", fbp)
  if (fbc) q.set("fbc", fbc)
  const img = new Image(1, 1)
  img.referrerPolicy = "no-referrer"
  img.src = `https://www.facebook.com/tr/?${q}`
}
