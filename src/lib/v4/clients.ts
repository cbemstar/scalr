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
  { id: "welcome", label: "Welcome", detail: "Getting access to your accounts" },
  { id: "audit", label: "Check-up", detail: "Finding what's working and what isn't" },
  { id: "setup", label: "Fixes", detail: "Fixing what the check-up found" },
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
  /** Leads: bookings, enquiries or calls counted as conversions (see the client's leadWord). */
  leads: number
  note: string
  emailedAt?: string
}

/** Where a problem from the audit is up to. */
export type FindingStatus = "next" | "doing" | "fixed" | "yours"

export const FINDING_STATUS: Record<FindingStatus, string> = {
  next: "Up next",
  doing: "Working on it",
  fixed: "Fixed",
  yours: "Your step",
}

export const isFindingStatus = (v: string): v is FindingStatus => v in FINDING_STATUS

/** One problem from the audit, in plain words. */
export type AuditFinding = {
  id: string
  /** The problem, e.g. "Bookings aren't being counted". */
  title: string
  /** What it means for the client's business, in a sentence. */
  meaning: string
  /** What Karan is doing about it, in a sentence. */
  action: string
  status: FindingStatus
}

export type ClientAudit = {
  /** Two or three plain sentences: the big picture. */
  summary: string
  /** What's already going well, one short line each. */
  wins: string[]
  /** Problems and what's being done, most important first. */
  findings: AuditFinding[]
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
  /** One plain sentence at the top of the dashboard: where things stand right now. */
  headline: string
  /** What a conversion is for this client, singular: "booking", "enquiry", "lead". */
  leadWord: string
  stage: ClientStage
  /** Which service they signed up for, a SERVICE_PRESETS id. Older clients have none: Google Ads. */
  service?: ServiceId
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

export type ServiceId = "google-ads" | "website" | "ai" | "email"

/**
 * The services a client can sign up for. Each one sets the welcome email's wording and the
 * standard "what's included" list, taken from how the homepage describes that service. Karan can
 * still edit the list per client.
 */
export const SERVICE_PRESETS: Record<ServiceId, { label: string; scope: string[]; aside?: string }> = {
  "google-ads": { label: "Google Ads management", scope: DEFAULT_SCOPE, aside: "Your ad spend is paid straight to Google and isn't part of the monthly fee." },
  website: {
    label: "Website design",
    scope: [
      "A fast, well-structured Webflow site designed around how your customers decide",
      "Clear pages, quick load times and enquiry forms that land in the right inbox",
      "CMS set up so your team can update content without calling me",
      "Technical SEO set up from the start",
      "You own the site and every account behind it",
    ],
  },
  ai: {
    label: "AI follow-up and admin",
    scope: [
      "An AI time audit of where your week goes",
      "Automations set up in the tools you already use, with Zapier or Make",
      "Claude and ChatGPT assistants for instant replies, quote drafts and reminders",
      "A person checking anything customer-facing",
      "Training for you and your team",
    ],
  },
  email: {
    label: "Email marketing",
    scope: [
      "Branded email templates that look right in every inbox",
      "Automated flows: a welcome series, enquiry nurture and re-booking reminders",
      "Set up in Klaviyo or Mailchimp",
      "List setup included",
    ],
  },
}

export const isServiceId = (v: string): v is ServiceId => v in SERVICE_PRESETS
export const serviceOf = (c: Pick<AdsClient, "service">): ServiceId => c.service ?? "google-ads"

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

/** "booking" → "bookings"; "enquiry" → "enquiries". */
export const plural = (word: string, n = 2) =>
  n === 1 ? word : /[^aeiou]y$/i.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`

/** The client's conversion word, defaulting to "lead". */
export const leadWordOf = (c: AdsClient) => (c.leadWord || "lead").trim().toLowerCase()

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
  goal: "More campervan hire bookings over summer",
  headline:
    "Bookings are now counted properly, and 6 came from your ads in November. Next up: showing your ads to more of the people searching.",
  leadWord: "booking",
  stage: "setup",
  scope: DEFAULT_SCOPE,
  welcomeNote: DEFAULT_WELCOME_NOTE,
  welcomeSentAt: "2026-11-03T20:00:00.000Z",
  weeklyEmails: true,
  audit: {
    summary:
      "People are searching for campervan hire and clicking your ads, and the clicks are cheap. The big gap was that bookings weren't being counted, so Google had no way to tell which clicks were worth paying for. Fixing that comes first, then getting your ads in front of more of the people searching.",
    wins: [
      "People who click are searching for exactly what you offer",
      "Clicks cost about $1.40 each, which is cheap for campervan hire",
      "One-way trips to Queenstown already bring in bookings",
      "The ads are well written and highlight what makes you different",
    ],
    findings: [
      {
        id: "f1",
        title: "Bookings weren't being counted",
        meaning: "Google couldn't tell which clicks turned into bookings, so it couldn't spend your money on the ones that do.",
        action: "Booking tracking is set up and tested, so every booking now shows up in your account.",
        status: "fixed",
      },
      {
        id: "f2",
        title: "Your ads only showed for about 1 in 6 searches",
        meaning: "Most people searching for campervan hire in your area never saw you, right in peak season.",
        action: "Raising the daily budget on the searches that bring bookings, and improving ad quality so Google shows them more.",
        status: "doing",
      },
      {
        id: "f3",
        title: "The price in the ads didn't match the website",
        meaning: "People expecting one price and seeing another can lose trust and leave.",
        action: "Ads now show the same starting price as your website.",
        status: "fixed",
      },
      {
        id: "f4",
        title: "Most ads sent people to the home page",
        meaning: "Visitors had to click around to find the booking form, and some gave up.",
        action: "Sending each ad to the page that matches what the person searched for.",
        status: "doing",
      },
      {
        id: "f5",
        title: "The booking form is long",
        meaning: "Every extra question before payment loses a few bookings.",
        action: "Suggesting which questions can wait until after the booking is paid.",
        status: "next",
      },
    ],
    publishedAt: "2026-11-12T22:00:00.000Z",
  },
  updates: [
    { id: "s1", date: "2026-11-14", at: "2026-11-14T03:00:00.000Z", category: "tracking", title: "Bookings are now counted", detail: "Every booking made on your website now shows up in Google Ads, so Google can learn which searches bring paying customers." },
    { id: "s2", date: "2026-11-14", at: "2026-11-14T04:00:00.000Z", category: "tracking", title: "Phone calls from ads are counted too", detail: "Calls longer than a minute from the call button on your ad now count as well." },
    { id: "s3", date: "2026-11-18", at: "2026-11-18T02:00:00.000Z", category: "negatives", title: "Stopped paying for the wrong searches", detail: "Your ads no longer show to people looking to buy a campervan, free camping spots or jobs." },
    { id: "s4", date: "2026-11-25", at: "2026-11-25T02:00:00.000Z", category: "landing", title: "Ads now go to the right page", detail: "Someone searching for one-way hire now lands on your one-way page, not the home page." },
    { id: "s5", date: "2026-12-02", at: "2026-12-02T02:00:00.000Z", category: "ads", title: "Ads match your website's price", detail: "The ads now show the same starting price as your website, and mention free cancellation." },
    { id: "s6", date: "2026-12-09", at: "2026-12-09T02:00:00.000Z", category: "bids", title: "More budget on the searches that bring bookings", detail: "One-way trips to Queenstown bring the most bookings, so they now get a bigger share of the daily budget." },
  ],
  months: [
    { month: "2026-11", spend: 62000, clicks: 430, leads: 6, note: "The first month with bookings counted, from 14 November, so the real number was a little higher." },
    { month: "2026-10", spend: 58000, clicks: 400, leads: 0, note: "Before Scalr. Bookings weren't being counted yet." },
  ],
}
