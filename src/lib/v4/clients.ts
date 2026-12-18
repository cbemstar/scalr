/**
 * Google Ads management clients — the record behind each client's private dashboard.
 *
 * Storage (private Vercel Blob, same store as the render jobs):
 *   clients/accounts/<id>.json     one client (this file's AdsClient)
 *
 * Nothing reaches a client except through Karan's admin page (/api/clients/admin): the welcome
 * email, a published audit, logged changes and monthly numbers. The dashboard opens from a secret
 * link that becomes an HttpOnly cookie, the same way the render previews work.
 */
import { randomBytes } from "node:crypto"

import { list, put } from "@vercel/blob"

import { readPrivateBlob } from "@/lib/v4/renders"

/** Where the client is in the service. Karan moves this on from the admin page. */
export type ClientStage = "welcome" | "audit" | "setup" | "optimise"

export const CLIENT_STAGES: { id: ClientStage; label: string; detail: string }[] = [
  { id: "welcome", label: "Welcome", detail: "Access to your Google Ads account and a clear brief" },
  { id: "audit", label: "Audit", detail: "What's bringing in leads, and what's wasting spend" },
  { id: "setup", label: "Fixes", detail: "Conversion tracking, structure and the quick wins from the audit" },
  { id: "optimise", label: "Ongoing", detail: "Weekly improvements and a monthly report" },
]

/** Kinds of change, shown as tags on the client's timeline. */
export const UPDATE_CATEGORIES = {
  tracking: "Conversion tracking",
  keywords: "Keywords",
  negatives: "Negative keywords",
  ads: "Ads and headlines",
  bids: "Bids and budget",
  structure: "Campaign structure",
  landing: "Landing page",
  reporting: "Reporting",
  other: "Other",
} as const

export type UpdateCategory = keyof typeof UPDATE_CATEGORIES

export const isCategory = (v: string): v is UpdateCategory => v in UPDATE_CATEGORIES

/** One change Karan logged. */
export type ClientUpdate = {
  id: string
  /** Day the change was made, YYYY-MM-DD (NZ). */
  date: string
  /** When it was logged, ISO. */
  at: string
  category: UpdateCategory
  title: string
  /** What changed and why, in a sentence or two. */
  detail: string
  /** When it went out in an update email. Empty until then. */
  emailedAt?: string
}

/** One month of results, typed in by Karan from Google Ads. */
export type MonthStats = {
  /** YYYY-MM. */
  month: string
  /** Ad spend in NZD cents (paid by the client to Google). */
  spend: number
  clicks: number
  /** Leads: enquiries, calls and bookings counted as conversions. */
  leads: number
  note: string
  emailedAt?: string
}

export type ClientAudit = {
  summary: string
  working: string[]
  notWorking: string[]
  plan: string[]
  publishedAt?: string
  emailedAt?: string
}

export type AdsClient = {
  id: string
  /** Secret in the client's dashboard link. */
  key: string
  createdAt: string
  updatedAt: string
  client: { name: string; email: string; business: string; website: string }
  /** Monthly fee in NZD cents. */
  fee: number
  /** First day of the service, YYYY-MM-DD. */
  startDate: string
  /** The goal in the client's words, e.g. "More campervan hire enquiries". */
  goal: string
  stage: ClientStage
  /** What the monthly fee covers, one line each. */
  scope: string[]
  /** Karan's note in the welcome email about what he needs from the client first. */
  welcomeNote: string
  welcomeSentAt?: string
  audit?: ClientAudit
  updates: ClientUpdate[]
  months: MonthStats[]
  /** Monday update emails on or off for this client. */
  weeklyEmails: boolean
  lastDigestAt?: string
}

/** What $1,200 a month of Google Ads management covers. Karan edits this per client. */
export const DEFAULT_SCOPE = [
  "A full audit of your Google Ads account: what's bringing in leads and what's wasting spend",
  "Conversion tracking set up and checked, so every enquiry, call and booking is counted",
  "Keyword research, plus regular negative keyword clean-ups to cut wasted clicks",
  "Ad headlines and descriptions written, tested and refreshed",
  "Bids and budget managed to get the most leads from your spend",
  "Landing page suggestions to turn more clicks into enquiries",
  "A monthly report in plain English, and every change logged on your dashboard",
]

export const DEFAULT_WELCOME_NOTE =
  "If you haven't already, please accept my access request to your Google Ads account so I can start the audit."

export const AD_SPEND_NOTE = "Your ad spend is paid straight to Google and isn't part of the monthly fee."

const ID_RE = /^[0-9]{8}-[0-9a-f]{8}$/
export const isClientId = (id: string) => ID_RE.test(id)

export function newClientId() {
  const day = new Date().toISOString().slice(0, 10).replaceAll("-", "")
  return `${day}-${randomBytes(4).toString("hex")}`
}
export const newClientKey = () => randomBytes(18).toString("base64url")
export const newUpdateId = () => randomBytes(6).toString("hex")

/** Admin cookie for /api/clients (same token as the render admin, its own cookie path). */
export const CLIENTS_ADMIN_COOKIE = "scalr_clients_admin"
export const dashboardCookie = (id: string) => `scalr_ck_${id}`

export const clientsRoute = "/clients"
export const clientDashboardPage = (id: string) => `${clientsRoute}/${id}`
/** The emailed link: sets the key cookie, then redirects to the clean dashboard URL. */
export const clientDashboardHref = (id: string, key: string) =>
  `/api/clients/open?c=${id}&k=${encodeURIComponent(key)}`

const clientPath = (id: string) => `clients/accounts/${id}.json`

export async function loadClient(id: string): Promise<AdsClient | null> {
  if (!isClientId(id)) return null
  try {
    const file = await readPrivateBlob(clientPath(id))
    return file ? (JSON.parse(file.bytes.toString("utf8")) as AdsClient) : null
  } catch (err) {
    console.error("Client load error", err)
    return null
  }
}

/** Saves the client whole. Only Karan's admin page and the Monday email write these. */
export async function saveClient(c: AdsClient) {
  c.updatedAt = new Date().toISOString()
  await put(clientPath(c.id), JSON.stringify(c, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  })
}

export async function listClients(): Promise<AdsClient[]> {
  const { blobs } = await list({ prefix: "clients/accounts/", limit: 1000 })
  const all = await Promise.all(blobs.map((b) => loadClient(b.pathname.replace(/^clients\/accounts\/|\.json$/g, ""))))
  return all
    .filter((c): c is AdsClient => Boolean(c))
    .sort((a, b) => a.client.business.localeCompare(b.client.business))
}

/** Newest first: by the day of the change, then when it was logged. */
export const sortedUpdates = (c: AdsClient) =>
  [...c.updates].sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at))

export const sortedMonths = (c: AdsClient) => [...c.months].sort((a, b) => b.month.localeCompare(a.month))

/** "$1,200" from cents. */
export const nzd = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-NZ", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`

/** Cost per lead in cents, or undefined with no leads. */
export const costPerLead = (m: MonthStats) => (m.leads > 0 ? Math.round(m.spend / m.leads) : undefined)

/** "December 2026" from "2026-12". */
export const monthName = (ym: string) => {
  const [y, m] = ym.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleString("en-NZ", { month: "long", year: "numeric", timeZone: "UTC" })
}

/** "18 Dec 2026" from "2026-12-18". */
export const dayLabel = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleString("en-NZ", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}

/** Today in New Zealand, YYYY-MM-DD. */
export const nzToday = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())

/** Splits a textarea into trimmed, non-empty lines (bullets and dashes removed). */
export const lines = (v: FormDataEntryValue | null, max = 30) =>
  String(v ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim().slice(0, 400))
    .filter(Boolean)
    .slice(0, max)

/** Updates not yet in an email. */
export const unsentUpdates = (c: AdsClient) => sortedUpdates(c).filter((u) => !u.emailedAt).reverse()

/**
 * A made-up client for /clients/sample, so the dashboard can be shown and checked without a real
 * client's data. Nothing is stored for it.
 */
export const SAMPLE_CLIENT: AdsClient = {
  id: "sample",
  key: "",
  createdAt: "2026-11-03T00:00:00.000Z",
  updatedAt: "2026-12-16T00:00:00.000Z",
  client: { name: "Sam Sample", email: "", business: "Sample Campers", website: "" },
  fee: 120000,
  startDate: "2026-11-03",
  goal: "More campervan hire enquiries for summer",
  stage: "optimise",
  scope: DEFAULT_SCOPE,
  welcomeNote: DEFAULT_WELCOME_NOTE,
  welcomeSentAt: "2026-11-03T20:00:00.000Z",
  weeklyEmails: true,
  audit: {
    summary:
      "The account gets plenty of clicks, but about a third of the budget goes on searches that never turn into bookings, and enquiries from the website aren't counted, so Google can't learn which clicks are worth paying for.",
    working: [
      "Brand searches bring in enquiries at a low cost",
      "The 'campervan hire Christchurch' ad group has the best click rate in the account",
      "Mobile ads with the call button get regular calls",
    ],
    notWorking: [
      "Website enquiry forms aren't tracked as conversions",
      "Broad match keywords pick up searches like 'campervan for sale' and 'free camping'",
      "Ads send everyone to the home page instead of the hire page",
      "No ad schedule, so budget runs out by mid-afternoon",
    ],
    plan: [
      "Set up conversion tracking for forms, calls and bookings",
      "Add negative keywords for buying, selling and free camping searches",
      "Split campaigns by location and send ads to matching landing pages",
      "Write new headlines around summer availability",
    ],
    publishedAt: "2026-11-12T22:00:00.000Z",
  },
  updates: [
    { id: "s1", date: "2026-11-14", at: "2026-11-14T03:00:00.000Z", category: "tracking", title: "Enquiry form tracked as a conversion", detail: "Every form sent from the hire page now counts as a lead in Google Ads, so bidding can focus on clicks that turn into enquiries." },
    { id: "s2", date: "2026-11-14", at: "2026-11-14T04:00:00.000Z", category: "tracking", title: "Calls from ads counted", detail: "Calls longer than 60 seconds from the ad's call button are now counted as leads." },
    { id: "s3", date: "2026-11-18", at: "2026-11-18T02:00:00.000Z", category: "negatives", title: "86 negative keywords added", detail: "Blocked searches about buying, selling, free camping and jobs, which made up about a third of last month's spend." },
    { id: "s4", date: "2026-11-25", at: "2026-11-25T02:00:00.000Z", category: "structure", title: "Campaigns split by pick-up location", detail: "Christchurch and Queenstown now have their own campaigns and budgets, so each can be adjusted on its own." },
    { id: "s5", date: "2026-12-02", at: "2026-12-02T02:00:00.000Z", category: "ads", title: "New headlines for summer bookings", detail: "Six new headlines about summer availability and free cancellation, tested against the old ads." },
    { id: "s6", date: "2026-12-09", at: "2026-12-09T02:00:00.000Z", category: "bids", title: "Switched to Maximise Conversions", detail: "With two weeks of conversion data in, bidding now aims for the most enquiries within the daily budget." },
    { id: "s7", date: "2026-12-16", at: "2026-12-16T02:00:00.000Z", category: "landing", title: "Landing page suggestion sent", detail: "Recommended adding prices and a booking calendar above the fold on the hire page." },
  ],
  months: [
    { month: "2026-11", spend: 185000, clicks: 1240, leads: 31, note: "First month with conversion tracking from 14 November, so the lead count is partial." },
    { month: "2026-10", spend: 190000, clicks: 1310, leads: 0, note: "Before Scalr. No conversion tracking, so leads weren't counted." },
  ],
}
