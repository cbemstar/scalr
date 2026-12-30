/**
 * AI renders service — shared server helpers: the order schema, the job record kept in private
 * Vercel Blob storage, and the environment switches.
 *
 * Storage layout (all private):
 *   renders/uploads/<random>/<file>      files the client dropped in (client upload)
 *   renders/jobs/<id>.json               the job record (this file's RenderJob)
 *   renders/drafts/<id>/<n>.png          AI drafts, for Karan's review only
 *
 * Nothing reaches the client until Karan publishes previews through /api/renders/admin.
 */
import { randomBytes } from "node:crypto"

import { get, head, list, put } from "@vercel/blob"
import sharp from "sharp"
import { z } from "zod"

export const RENDER_UPLOAD_PREFIX = "renders/uploads/"
/** Karan's own finished renders, uploaded from the studio page: renders/finals/<job>/<file>. */
export const renderFinalsPrefix = (id: string) => `renders/finals/${id}/`
export const RENDER_MAX_BYTES = 100 * 1024 * 1024

/**
 * Content types the upload token accepts. CAD and BIM files (DWG, IFC, SKP, RVT) arrive with
 * vendor or empty types, so whole families are allowed and the size cap does the limiting.
 */
export const RENDER_CONTENT_TYPES = ["image/*", "application/*", "model/*"]

/** Tracking values are cut to length rather than rejected, so an odd ad tag never blocks an order. */
const clip = (n: number) => z.string().transform((v) => v.slice(0, n))

export const renderOrderSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  business: z.string().trim().max(160).optional().default(""),
  pack: z.enum(["single", "builder", "developer", "unsure"]).default("unsure"),
  notes: z.string().trim().max(4000).optional().default(""),
  /** "I'm buying for a business and agree to the render terms" (consumer law contracting-out needs it in writing). */
  terms: z.literal(true),
  files: z
    .array(
      z.object({
        url: z.url(),
        pathname: z.string().startsWith(RENDER_UPLOAD_PREFIX),
        name: z.string().max(260),
        size: z.number().int().nonnegative(),
        contentType: z.string().max(120).optional().default(""),
      })
    )
    .min(1)
    .max(12),
  /** Where the visitor came from: landing page and ad tags, so Karan can see which ads bring jobs. */
  source: z
    .object({
      page: clip(200),
      referrer: clip(300),
      utm_source: clip(160),
      utm_medium: clip(160),
      utm_campaign: clip(160),
      utm_term: clip(160),
      utm_content: clip(160),
      gclid: clip(200),
    })
    .partial()
    .optional()
    .catch(undefined),
  /** Cloudflare Turnstile token; checked only when TURNSTILE_SECRET_KEY is set. */
  turnstileToken: z.string().max(4000).optional().default(""),
  /** Honeypot: real people leave it empty. */
  company: z.string().optional().default(""),
})

export type RenderOrder = z.infer<typeof renderOrderSchema>

export type RenderJobStatus = "received" | "drafting" | "in-review" | "preview-sent" | "approved" | "paid" | "delivered"

/** One comment on the client's review page, from the client or from Karan. */
export type RenderComment = {
  id: string
  at: string
  from: "client" | "scalr"
  /** Pathname of the preview it's about; empty for a general comment. */
  image: string
  text: string
}

export const RENDER_COMMENT_MAX = 2000
export const RENDER_COMMENTS_PER_JOB = 300

export type RenderImage = {
  pathname: string
  label: string
  /** Pixel size, measured when the image is saved (older images may not have it). */
  width?: number
  height?: number
  /** The 4K file clients download, made after payment (or this image itself when it's already 4K). */
  fourK?: { pathname: string; width?: number; height?: number }
  /** Drive file ids of the delivered 4K, Full HD and Web files (render-drive.ts). */
  delivery?: { fourK: string; hd: string; web: string; at: string }
}

/** The packs promise 4K files: at least this many pixels on the long edge (UHD 3840 × 2160). */
export const FOUR_K_LONG_EDGE = 3840

/** Reads an image's pixel size. Returns {} for a file sharp can't read. */
export async function measureImage(bytes: Buffer): Promise<{ width?: number; height?: number }> {
  try {
    const m = await sharp(bytes).metadata()
    return m.width && m.height ? { width: m.width, height: m.height } : {}
  } catch {
    return {}
  }
}

/** True when the image is known to be smaller than 4K, false when it's 4K or more, undefined if unknown. */
export const belowFourK = (img: RenderImage) =>
  img.width && img.height ? Math.max(img.width, img.height) < FOUR_K_LONG_EDGE : undefined

/** "5504 × 3072" for an image with a known size. */
export const pixelSize = (img: RenderImage) => (img.width && img.height ? `${img.width} × ${img.height}` : "")

export type RenderJob = {
  id: string
  /** Secret in the client's preview link. */
  key: string
  createdAt: string
  updatedAt: string
  status: RenderJobStatus
  client: { name: string; email: string; business: string }
  pack: RenderOrder["pack"]
  notes: string
  files: RenderOrder["files"]
  /** Landing page and ad tags the client arrived with. */
  source?: RenderOrder["source"]
  /**
   * Only for clients who said yes to the ads notice: what Meta needs to match the paid order to an
   * ad click (render-purchase.ts). Absent means nothing about this order goes to Meta.
   */
  meta?: { fbp?: string; fbc?: string; userAgent?: string }
  /** AI drafts, private to Karan. */
  drafts: RenderImage[]
  /** Images Karan approved for the client's watermarked preview. */
  previews: RenderImage[]
  /** Price shown on the preview page, e.g. "NZ$1,190". */
  price?: string
  /** Stripe Payment Link (or Checkout URL) for this job. */
  paymentUrl?: string
  /** Karan's message on the preview page. */
  message?: string
  /** Set when the job is paid (Stripe or marked by Karan). Downloads stay unlocked from then on. */
  paidAt?: string
  /** Price in NZD cents that Stripe Checkout charges. */
  amount?: number
  /** Client comments and Karan's replies, oldest first. */
  comments?: RenderComment[]
  /** When the client approved the current previews. Cleared when Karan republishes. */
  approvedAt?: string
  /** Set while the 4K files are being made after payment, so two runs don't pay for the same image. */
  fourKStartedAt?: string
  /** Google Drive copy of the job (render-drive.ts). */
  drive?: {
    folderId?: string
    workingFolderId?: string
    /** Shared with anyone who has the link; holds the client's downloads. */
    deliveryFolderId?: string
    /** Blob pathname -> Drive file id, for every file with a Drive copy. */
    files?: Record<string, string>
    /** Blob files that were already gone, with no Drive copy. */
    missing?: string[]
    busyAt?: string
    deliveredAt?: string
    workingClearedAt?: string
    archivedAt?: string
  }
  /** Latest Stripe Checkout session made for this job. */
  checkoutSessionId?: string
  /** How the job was paid, and Stripe's record of it. */
  paidVia?: "stripe" | "manual"
  payment?: { sessionId: string; paymentIntent: string; amount: number; currency: string; livemode: boolean }
  /** When the "paid" emails went out (sent once, from the Stripe webhook). */
  paidNotifiedAt?: string
  /** When the client ticked "buying for a business, agree to the render terms", and which version. */
  termsAcceptedAt?: string
  termsVersion?: string
  /**
   * Deposit Karan requests before starting (Builder plan and Developer campaign: 50%). Once paid,
   * the approval checkout charges only the balance (`balanceDue`).
   */
  deposit?: {
    /** NZD cents. */
    amount: number
    requestedAt: string
    checkoutSessionId?: string
    paidAt?: string
    sessionId?: string
    paymentIntent?: string
    livemode?: boolean
    notifiedAt?: string
  }
}

/** Version of the render terms at /renders/terms that new orders agree to. */
export const RENDER_TERMS_VERSION = "2026-12-25"

/** Packs that take a 50% deposit before work starts (Karan's terms, Dec 2026). */
export const DEPOSIT_PACKS: RenderOrder["pack"][] = ["builder", "developer"]

/** Deposit already paid, in cents (0 if none). */
export const depositPaid = (job: RenderJob) => (job.deposit?.paidAt ? job.deposit.amount : 0)

/** What the approval checkout charges: the price less any paid deposit, in cents. */
export const balanceDue = (job: RenderJob) =>
  typeof job.amount === "number" ? Math.max(job.amount - depositPaid(job), 0) : undefined

/** "NZ$1,190" from 119000 cents. Many clients are Australian, so the currency is always named. */
export const formatNzd = (cents: number) =>
  `NZ$${(cents / 100).toLocaleString("en-NZ", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`

/** Default price per pack, in NZD cents (developer is a starting price; Karan sets the real one). */
export const packAmount: Record<RenderOrder["pack"], number | undefined> = {
  single: 119000,
  builder: 249000,
  developer: 550000,
  unsure: undefined,
}

export const newCommentId = () => randomBytes(6).toString("hex")

export const isPaid = (job: RenderJob) => Boolean(job.paidAt) || job.status === "paid" || job.status === "delivered"

/**
 * Workflow status change that never takes a paid job back to an unpaid state (making revision
 * drafts or republishing after payment keeps the client's downloads).
 */
export function setStatus(job: RenderJob, status: RenderJobStatus) {
  if (isPaid(job) && status !== "paid" && status !== "delivered") return
  job.status = status
}

/** First name for greetings: letters only, so a form field can't put links in our emails. */
export const firstName = (name: string) =>
  (name.trim().split(/\s+/)[0] || "").replace(/[^\p{L}'-]/gu, "").slice(0, 40) || "there"

/** HttpOnly cookies that replace secrets in URLs (so they never reach analytics or logs). */
export const ADMIN_COOKIE = "scalr_render_admin"
export const previewCookie = (id: string) => `scalr_rk_${id}`

/** Reads one cookie from a request. */
export function cookieFrom(request: Request, name: string) {
  const raw = request.headers.get("cookie") || ""
  for (const part of raw.split(";")) {
    const i = part.indexOf("=")
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim())
  }
  return ""
}

/** The uploaded file as storage has it, or null if it isn't there. */
export async function uploadedFile(pathname: string) {
  try {
    const b = await head(pathname)
    return { size: b.size, contentType: b.contentType }
  } catch {
    return null
  }
}

/** Newest jobs first, for the review page's job list. */
export async function listJobs(limit = 50): Promise<RenderJob[]> {
  const { blobs } = await list({ prefix: "renders/jobs/", limit: 1000 })
  const newest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, limit)
  const jobs = await Promise.all(newest.map((b) => loadJob(b.pathname.replace(/^renders\/jobs\/|\.json$/g, ""))))
  return jobs.filter((j): j is RenderJob => Boolean(j))
}

/** One line for emails, e.g. "/renders/house-renders · google / cpc · nz-house-renders". */
export const sourceLine = (src: RenderOrder["source"]) => {
  if (!src) return "(unknown)"
  const parts = [
    src.page,
    src.utm_source || src.utm_medium ? `${src.utm_source || "?"} / ${src.utm_medium || "?"}` : "",
    src.utm_campaign,
    src.utm_term ? `term: ${src.utm_term}` : "",
    src.gclid ? "Google Ads click" : "",
    !src.utm_source && src.referrer ? `from ${src.referrer}` : "",
  ].filter(Boolean)
  return parts.join(" · ") || "(direct)"
}

export const blobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)
export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY)
export const adminToken = () => process.env.RENDER_ADMIN_TOKEN || ""

export function newJobId() {
  const day = new Date().toISOString().slice(0, 10).replaceAll("-", "")
  return `${day}-${randomBytes(4).toString("hex")}`
}

export function newJobKey() {
  return randomBytes(18).toString("base64url")
}

const jobPath = (id: string) => `renders/jobs/${id}.json`

/**
 * Saves the job. Jobs are read, changed and written whole, so two writers (the Stripe webhook,
 * Karan's review page, a client comment) can overlap. Before writing, carry forward what another
 * writer may have added since this copy was read: a payment, and comments (merged by id).
 */
export async function saveJob(job: RenderJob) {
  const stored = await loadJob(job.id)
  if (stored) {
    if (stored.paidAt && !job.paidAt) {
      job.paidAt = stored.paidAt
      job.paidVia = stored.paidVia
      job.payment = stored.payment
      job.status = stored.status
    }
    if (stored.paidNotifiedAt && !job.paidNotifiedAt) job.paidNotifiedAt = stored.paidNotifiedAt
    if (stored.comments?.length) {
      const ids = new Set((job.comments ?? []).map((c) => c.id))
      const missing = stored.comments.filter((c) => !ids.has(c.id))
      if (missing.length) job.comments = [...(job.comments ?? []), ...missing].sort((a, b) => a.at.localeCompare(b.at))
    }
  }
  job.updatedAt = new Date().toISOString()
  await put(jobPath(job.id), JSON.stringify(job, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  })
}

export async function readPrivateBlob(pathname: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  const res = await get(pathname, { access: "private", useCache: false })
  if (!res || res.statusCode !== 200 || !res.stream) return null
  const bytes = Buffer.from(await new Response(res.stream).arrayBuffer())
  return { bytes, contentType: res.blob.contentType || "application/octet-stream" }
}

/**
 * Opens a private blob as a stream, for responses that may be bigger than a function can return
 * in one piece (a 4K PNG is often 15–40 MB; buffered responses are capped at 4.5 MB).
 */
export async function openPrivateBlob(pathname: string) {
  const res = await get(pathname, { access: "private", useCache: false })
  if (!res || res.statusCode !== 200 || !res.stream) return null
  return { stream: res.stream, contentType: res.blob.contentType || "application/octet-stream", size: res.blob.size }
}

export async function loadJob(id: string): Promise<RenderJob | null> {
  if (!/^[0-9]{8}-[0-9a-f]{8}$/.test(id)) return null
  try {
    const file = await readPrivateBlob(jobPath(id))
    return file ? (JSON.parse(file.bytes.toString("utf8")) as RenderJob) : null
  } catch (err) {
    console.error("Render job load error", err)
    return null
  }
}

/** Constant-time-ish comparison for the preview key and admin token. */
export function safeEqual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export const packLabel: Record<RenderOrder["pack"], string> = {
  single: "Single home (NZ$1,190)",
  builder: "Builder plan (NZ$2,490)",
  developer: "Developer campaign (from NZ$5,500)",
  unsure: "Not sure yet",
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** Sends one email through Resend. Returns false when Resend isn't configured or fails. */
export async function sendEmail(opts: { to: string; subject: string; text: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY
  if (!key) return false
  const from = process.env.RENDERS_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || "Karan at Scalr <karan@mail.scalr.co.nz>"
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [opts.to],
        // mail.scalr.co.nz only sends, so replies always go to an inbox Karan reads.
        reply_to: opts.replyTo || process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: opts.subject,
        text: opts.text,
        html: opts.html,
      }),
    })
    if (!res.ok) console.error("Resend send failed", res.status, await res.text().catch(() => ""))
    return res.ok
  } catch (err) {
    console.error("Resend send error", err)
    return false
  }
}

export function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://www.scalr.co.nz"
}
