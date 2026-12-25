/**
 * Google Drive handover and storage cleanup for render jobs, so Vercel Blob only holds jobs that
 * are still in progress (Karan, Dec 2026: keep Vercel within its free limits, keep finished work
 * organised in his Drive).
 *
 *   Paid job, 4K files made  -> 4K, Full HD and Web files go to Drive, in
 *                               "Scalr Renders/<job>/Delivery" (anyone with the link can view).
 *                               The client's download buttons then open those Drive files, and
 *                               the Blob copies of the delivered images are deleted.
 *   Same moment              -> the client's plans and the unused drafts are copied to
 *                               "<job>/Working files" (private). Their Blob copies are deleted
 *                               30 days after payment, which leaves time for change requests.
 *   Unpaid job left 60 days  -> everything is copied to "Working files" and removed from Blob.
 *
 * A Blob file is only deleted once Drive has confirmed a copy of the same size. The job record
 * (a few KB of JSON) always stays in Blob, and readStored/openStored fall back to the Drive copy,
 * so admin thumbnails, client views and revision drafts keep working after a file has moved.
 *
 * Access: an OAuth client in Karan's own Google Cloud project with only the drive.file scope (the
 * site sees nothing in his Drive except files it created). Set GOOGLE_DRIVE_CLIENT_ID,
 * GOOGLE_DRIVE_CLIENT_SECRET and GOOGLE_DRIVE_REFRESH_TOKEN; without them nothing here runs and
 * files stay in Blob as before. Setup steps: docs/renders/google-drive.md.
 */
import { del, get, list, put } from "@vercel/blob"
import sharp from "sharp"

import {
  isPaid,
  loadJob,
  openPrivateBlob,
  readPrivateBlob,
  saveJob,
  type RenderImage,
  type RenderJob,
} from "./renders"

const API = "https://www.googleapis.com/drive/v3"
const UPLOAD = "https://www.googleapis.com/upload/drive/v3"
const FOLDER = "application/vnd.google-apps.folder"
const LOCK_MS = 10 * 60 * 1000
/** Plans and drafts of a paid job stay in Blob this long, for change requests. */
export const WORKING_KEEP_DAYS = 30
/** Unpaid jobs untouched this long are archived to Drive and cleared from Blob. */
export const STALE_DAYS = 60

/** Vercel Blob storage Karan wants to stay within (Hobby includes 1 GB). */
export const blobLimitBytes = () => (Number(process.env.RENDER_BLOB_LIMIT_MB) || 1024) * 1024 * 1024
export const BLOB_WARN_SHARE = 0.7

/**
 * The refresh token comes from GOOGLE_DRIVE_REFRESH_TOKEN or, more simply, from admin's "Connect
 * Google Drive" button (/api/renders/drive-connect), which saves it privately in Blob here. It is
 * never shown on a page. Call loadDriveToken() before driveConfigured() in a fresh request.
 */
export const DRIVE_TOKEN_PATH = "renders/drive-token.json"
let stored: { refreshToken: string; connectedAt: string } | null | undefined
let storedAt = 0

export async function loadDriveToken(force = false) {
  if (!force && stored !== undefined && Date.now() - storedAt < 5 * 60_000) return
  try {
    const res = await get(DRIVE_TOKEN_PATH, { access: "private", useCache: false })
    stored = res && res.statusCode === 200 && res.stream ? JSON.parse(await new Response(res.stream).text()) : null
  } catch {
    stored = null
  }
  storedAt = Date.now()
}

/** Saves a refresh token from the connect button and uses it from now on. */
export async function saveDriveToken(refreshToken: string) {
  const value = { refreshToken, connectedAt: new Date().toISOString() }
  await put(DRIVE_TOKEN_PATH, JSON.stringify(value), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  })
  stored = value
  storedAt = Date.now()
  token = null
}

const refreshToken = () => process.env.GOOGLE_DRIVE_REFRESH_TOKEN || stored?.refreshToken || ""

/** The Google client exists in Vercel (ID and secret), so the connect button can work. */
export const driveClientConfigured = () =>
  Boolean(process.env.GOOGLE_DRIVE_CLIENT_ID && process.env.GOOGLE_DRIVE_CLIENT_SECRET)

export const driveConfigured = () => Boolean(driveClientConfigured() && refreshToken())

/** Where Google sends Karan back after he allows access. Add this to the Google client. */
export const driveRedirectUri = (origin: string) => `${origin}/api/renders/drive-connect/callback`
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file"
/** Ties Google's reply to the connect request that started it. */
export const DRIVE_STATE_COOKIE = "scalr_drive_state"

/* ------------------------------------------------------------------ Drive API */

let token: { value: string; until: number } | null = null

async function accessToken() {
  if (token && token.until > Date.now() + 60_000) return token.value
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_DRIVE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || "",
      refresh_token: refreshToken(),
      grant_type: "refresh_token",
    }),
  })
  const body = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string }
  if (!res.ok || !body.access_token) throw new Error(`Google sign-in failed (${body.error || res.status})`)
  token = { value: body.access_token, until: Date.now() + (body.expires_in ?? 3600) * 1000 }
  return token.value
}

async function drive<T>(path: string, init: RequestInit = {}, base = API): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${await accessToken()}`, ...(init.headers || {}) },
  })
  if (!res.ok) throw new Error(`Drive ${init.method || "GET"} ${path.split("?")[0]} failed: ${res.status} ${(await res.text().catch(() => "")).slice(0, 300)}`)
  return (await res.json()) as T
}

type DriveFile = { id: string; size?: string; webViewLink?: string; webContentLink?: string }

/** Finds the app's folder with these tags under parent, or makes it. */
async function folder(name: string, parent: string | null, tag: Record<string, string>) {
  const tags = Object.entries(tag)
    .map(([k, v]) => `appProperties has { key='${k}' and value='${v}' }`)
    .join(" and ")
  const q = `mimeType='${FOLDER}' and trashed=false and ${tags}${parent ? ` and '${parent}' in parents` : ""}`
  const found = await drive<{ files: DriveFile[] }>(`/files?q=${encodeURIComponent(q)}&fields=files(id,webViewLink)&pageSize=1`)
  if (found.files[0]) return found.files[0]
  return drive<DriveFile>(`/files?fields=id,webViewLink`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: FOLDER, ...(parent ? { parents: [parent] } : {}), appProperties: tag }),
  })
}

async function upload(parent: string, name: string, contentType: string, bytes: Buffer, tag: Record<string, string>) {
  const start = await fetch(`${UPLOAD}/files?uploadType=resumable&fields=id,size,webViewLink,webContentLink`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": contentType,
      "X-Upload-Content-Length": String(bytes.length),
    },
    body: JSON.stringify({ name, parents: [parent], appProperties: tag }),
  })
  const session = start.headers.get("location")
  if (!start.ok || !session) throw new Error(`Drive upload of ${name} didn't start: ${start.status}`)
  const res = await fetch(session, {
    method: "PUT",
    headers: { "Content-Type": contentType, "Content-Length": String(bytes.length) },
    body: new Uint8Array(bytes),
  })
  const file = (await res.json().catch(() => ({}))) as DriveFile
  if (!res.ok || !file.id) throw new Error(`Drive upload of ${name} failed: ${res.status}`)
  // Only treat the copy as safe when Drive holds every byte.
  if (Number(file.size) !== bytes.length) throw new Error(`Drive copy of ${name} is ${file.size} bytes, expected ${bytes.length}`)
  return file
}

/** Anyone with the link can view (and so download). Used only on a job's Delivery folder. */
async function shareWithLink(id: string) {
  await drive(`/files/${id}/permissions?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "anyone", role: "reader" }),
  })
}

async function driveStream(id: string) {
  const res = await fetch(`${API}/files/${id}?alt=media`, { headers: { Authorization: `Bearer ${await accessToken()}` } })
  if (!res.ok || !res.body) return null
  return {
    stream: res.body,
    contentType: res.headers.get("content-type") || "application/octet-stream",
    size: Number(res.headers.get("content-length")) || undefined,
  }
}

/** A Drive file the site made, as a stream (null if Drive isn't set up or the file is gone). */
export async function openDriveFile(id: string) {
  await loadDriveToken()
  return driveConfigured() ? driveStream(id).catch(() => null) : null
}

/** Direct download link for a file Drive holds (works for anyone once its folder is shared). */
export const driveDownloadUrl = (id: string) => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`
export const driveFolderUrl = (id: string) => `https://drive.google.com/drive/folders/${encodeURIComponent(id)}`

/* ------------------------------------------------------------- reading files */

/** A job's file from Blob, or from its Drive copy once it has moved. */
export async function readStored(job: RenderJob, pathname: string) {
  const blob = await readPrivateBlob(pathname).catch(() => null)
  if (blob) return blob
  const id = job.drive?.files?.[pathname]
  if (!id) return null
  await loadDriveToken()
  if (!driveConfigured()) return null
  const file = await driveStream(id).catch(() => null)
  if (!file) return null
  return { bytes: Buffer.from(await new Response(file.stream).arrayBuffer()), contentType: file.contentType }
}

/** Streaming version of readStored, for responses. */
export async function openStored(job: RenderJob, pathname: string) {
  const blob = await openPrivateBlob(pathname).catch(() => null)
  if (blob) return blob
  const id = job.drive?.files?.[pathname]
  if (!id) return null
  await loadDriveToken()
  if (!driveConfigured()) return null
  return driveStream(id).catch(() => null)
}

/* ---------------------------------------------------------------- job folders */

const safeName = (s: string) => s.replace(/[\\/:*?"<>|\n\r\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80)

async function update(id: string, change: (job: RenderJob) => void) {
  const fresh = await loadJob(id)
  if (!fresh) return null
  change(fresh)
  await saveJob(fresh)
  return fresh
}

/** The "Scalr Renders" folder in Karan's Drive (made on first use). Doubles as a connection check. */
export const ensureRoot = () => folder("Scalr Renders", null, { scalr: "root" })

async function jobFolders(job: RenderJob) {
  const root = await ensureRoot()
  const who = safeName(job.client.business || job.client.name) || "Client"
  const day = new Date(job.createdAt).toLocaleDateString("en-CA", { timeZone: "Pacific/Auckland" })
  const top = await folder(`${day} · ${who} · ${job.id}`, root.id, { scalrJob: job.id })
  const working = await folder("Working files", top.id, { scalrJob: job.id, scalrPart: "working" })
  return { top, working }
}

async function deliveryFolder(jobId: string, parent: string) {
  const delivery = await folder("Delivery", parent, { scalrJob: jobId, scalrPart: "delivery" })
  await shareWithLink(delivery.id)
  return delivery
}

/** Copies one Blob file into a Drive folder unless it's already there. Returns false if it isn't in Blob. */
async function archiveFile(job: RenderJob, pathname: string, parent: string, name: string) {
  if (job.drive?.files?.[pathname] || job.drive?.missing?.includes(pathname)) return true
  const file = await readPrivateBlob(pathname).catch(() => null)
  if (!file) {
    // Gone from Blob with no Drive copy (deleted before this existed): note it so it isn't retried.
    const fresh = await update(job.id, (j) => {
      j.drive = { ...(j.drive ?? {}), missing: [...new Set([...(j.drive?.missing ?? []), pathname])] }
    })
    if (fresh) job.drive = fresh.drive
    return false
  }
  const saved = await upload(parent, safeName(name) || "file", file.contentType, file.bytes, { scalrJob: job.id })
  const fresh = await update(job.id, (j) => {
    j.drive = { ...(j.drive ?? {}), files: { ...(j.drive?.files ?? {}), [pathname]: saved.id } }
  })
  if (fresh) job.drive = fresh.drive
  return true
}

const extOf = (contentType: string) =>
  ({ "image/png": "png", "image/jpeg": "jpg", "image/tiff": "tif", "image/webp": "webp", "application/pdf": "pdf" })[contentType] || "bin"

/** Paths of a job's files that live in Blob, besides the job record. */
const workingPaths = (job: RenderJob) => {
  const delivered = new Set(job.previews.flatMap((p) => [p.pathname, p.fourK?.pathname].filter(Boolean) as string[]))
  return [
    ...job.files.map((f) => ({ pathname: f.pathname, name: `Client file · ${f.name}` })),
    ...job.drafts
      .filter((d) => !delivered.has(d.pathname))
      .map((d, i) => ({ pathname: d.pathname, name: `Draft ${i + 1} · ${d.label}` })),
  ]
}

/* ------------------------------------------------------------------- handover */

/** True when a paid job has 4K files that aren't in Drive yet and no run is going. */
export const needsHandover = (job: RenderJob) =>
  driveConfigured() &&
  isPaid(job) &&
  job.previews.length > 0 &&
  job.previews.every((p) => p.fourK) &&
  job.previews.some((p) => !p.delivery) &&
  !(job.drive?.busyAt && Date.now() - +new Date(job.drive.busyAt) < LOCK_MS)

/** 4K, Full HD and Web files of one image, as Drive will hold them. */
async function deliveryFiles(job: RenderJob, p: RenderImage, n: number) {
  const source = await readStored(job, p.fourK?.pathname || p.pathname)
  if (!source) return null
  const name = `Scalr render ${n} · ${safeName(p.label) || job.id}`
  // Print-ready formats go as they are; WebP becomes a lossless PNG with the same pixels.
  const printReady = ["image/png", "image/jpeg", "image/tiff"].includes(source.contentType)
  const fourK = printReady
    ? source
    : { bytes: await sharp(source.bytes).keepIccProfile().png({ compressionLevel: 6 }).toBuffer(), contentType: "image/png" }
  const smaller = async (edge: number, quality: number) =>
    sharp(source.bytes).resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true }).keepIccProfile().jpeg({ quality, mozjpeg: true }).toBuffer()
  return {
    fourK: { name: `${name} · 4K.${extOf(fourK.contentType)}`, ...fourK },
    hd: { name: `${name} · Full HD.jpg`, bytes: await smaller(1920, 92), contentType: "image/jpeg" },
    web: { name: `${name} · Web.jpg`, bytes: await smaller(1280, 85), contentType: "image/jpeg" },
  }
}

export async function handoverToDrive(id: string): Promise<{ delivered: number; removed: number; errors: string[] }> {
  await loadDriveToken()
  let job = await loadJob(id)
  if (!job || !needsHandover(job)) return { delivered: 0, removed: 0, errors: [] }
  await update(id, (j) => {
    j.drive = { ...(j.drive ?? {}), busyAt: new Date().toISOString() }
  })
  let delivered = 0
  let removed = 0
  const errors: string[] = []
  try {
    const { top, working } = await jobFolders(job)
    const delivery = await deliveryFolder(id, top.id)
    job =
      (await update(id, (j) => {
        j.drive = { ...(j.drive ?? {}), folderId: top.id, workingFolderId: working.id, deliveryFolderId: delivery.id }
      })) ?? job

    for (const [i, p] of job.previews.entries()) {
      if (p.delivery) continue
      try {
        const files = await deliveryFiles(job, p, i + 1)
        if (!files) {
          errors.push(`Image ${i + 1}: file not found`)
          continue
        }
        const up = async (f: { name: string; bytes: Buffer; contentType: string }) =>
          (await upload(delivery.id, f.name, f.contentType, f.bytes, { scalrJob: id })).id
        const result = { fourK: await up(files.fourK), hd: await up(files.hd), web: await up(files.web), at: new Date().toISOString() }
        job =
          (await update(id, (j) => {
            const q = j.previews.find((x) => x.pathname === p.pathname)
            if (q) q.delivery = result
            // The 4K copy in Drive stands in for both Blob files from now on.
            j.drive = {
              ...(j.drive ?? {}),
              files: { ...(j.drive?.files ?? {}), [p.pathname]: result.fourK, ...(p.fourK ? { [p.fourK.pathname]: result.fourK } : {}) },
            }
          })) ?? job
        delivered++
      } catch (err) {
        errors.push(`Image ${i + 1}: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    // Plans and unused drafts: a private copy now, removed from Blob after the change window.
    for (const f of workingPaths(job)) {
      try {
        await archiveFile(job, f.pathname, working.id, f.name)
      } catch (err) {
        errors.push(`${f.name}: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    // Delivered images now come from Drive, so their Blob copies can go.
    removed += await removeFromBlob(
      job,
      job.previews.filter((p) => p.delivery).flatMap((p) => [p.pathname, p.fourK?.pathname].filter(Boolean) as string[])
    )
    await update(id, (j) => {
      j.drive = { ...(j.drive ?? {}), deliveredAt: j.previews.every((p) => p.delivery) ? new Date().toISOString() : j.drive?.deliveredAt }
    })
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err))
  } finally {
    await update(id, (j) => {
      if (j.drive) j.drive.busyAt = undefined
    })
  }
  if (errors.length) console.error(`Render Drive handover ${id}:`, errors.join(" | "))
  return { delivered, removed, errors }
}

/** Deletes Blob files that have a Drive copy. Returns how many went. */
async function removeFromBlob(job: RenderJob, paths: string[]) {
  const safe = [...new Set(paths)].filter((p) => job.drive?.files?.[p])
  if (!safe.length) return 0
  await del(safe)
  return safe.length
}

/* -------------------------------------------------------- daily tidy (cron) */

/** Every file of a job that may sit in Blob, besides the job record. */
const allPaths = (job: RenderJob) => [
  ...workingPaths(job),
  ...job.previews.map((p, i) => ({ pathname: p.pathname, name: `Preview ${i + 1} · ${p.label}` })),
  ...job.previews.flatMap((p, i) => (p.fourK && p.fourK.pathname !== p.pathname ? [{ pathname: p.fourK.pathname, name: `Render ${i + 1} · 4K` }] : [])),
]

const stillToMove = (job: RenderJob, paths: { pathname: string }[]) =>
  paths.some((f) => !job.drive?.files?.[f.pathname] && !job.drive?.missing?.includes(f.pathname))

/** A paid, delivered job whose plans and drafts are still waiting to leave Blob. */
export const needsWorkingClear = (job: RenderJob) =>
  Boolean(job.drive?.deliveredAt) && (!job.drive?.workingClearedAt || stillToMove(job, workingPaths(job)))

/** An unpaid job with files not yet archived. */
export const needsArchive = (job: RenderJob) =>
  !job.drive?.archivedAt || stillToMove(job, allPaths(job))

/**
 * Copies a job's remaining Blob files to its private Working files folder in Drive, then deletes
 * the Blob copies. which: "working" for a paid job's plans and drafts, "all" for an unpaid job.
 */
export async function archiveJob(job: RenderJob, which: "working" | "all") {
  const { top, working } = await jobFolders(job)
  await update(job.id, (j) => {
    j.drive = { ...(j.drive ?? {}), folderId: top.id, workingFolderId: working.id }
  })
  const paths = which === "all" ? allPaths(job) : workingPaths(job)
  for (const f of paths) await archiveFile(job, f.pathname, working.id, f.name)
  const removed = await removeFromBlob(job, paths.map((f) => f.pathname))
  const at = new Date().toISOString()
  await update(job.id, (j) => {
    j.drive = { ...(j.drive ?? {}), ...(which === "all" ? { archivedAt: at } : { workingClearedAt: at }) }
  })
  return removed
}

type StorageState = { bytes: number; files: number; countedAt: string; warnedAt?: string }
const STATE_PATH = "renders/storage.json"

export async function storageState(): Promise<StorageState | null> {
  const file = await readPrivateBlob(STATE_PATH).catch(() => null)
  return file ? (JSON.parse(file.bytes.toString("utf8")) as StorageState) : null
}

/** Adds up everything in the Blob store (all of the site's files, not only renders). */
export async function countStorage(): Promise<StorageState> {
  let bytes = 0
  let files = 0
  let cursor: string | undefined
  do {
    const page = await list({ cursor, limit: 1000 })
    for (const b of page.blobs) {
      bytes += b.size
      files++
    }
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  const before = await storageState()
  const state: StorageState = { bytes, files, countedAt: new Date().toISOString(), warnedAt: before?.warnedAt }
  await put(STATE_PATH, JSON.stringify(state), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" })
  return state
}

export const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(bytes < 100 * 1024 * 1024 ? 1 : 0)} MB`


/** Records that Karan was emailed about storage, so the warning goes at most weekly. */
export async function markWarned(state: StorageState) {
  await put(STATE_PATH, JSON.stringify({ ...state, warnedAt: new Date().toISOString() }), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  })
}
