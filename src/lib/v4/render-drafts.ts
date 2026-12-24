/**
 * Makes AI drafts for a render job and saves them privately for Karan's review. Drafts never go
 * to the client directly: Karan picks which ones become watermarked previews (admin "publish").
 */
import { put } from "@vercel/blob"

import { buildRenderPrompt, draftRender, GEMINI_INPUT_TYPES, type ReferenceFile } from "./gemini-render"
import { readStored } from "./render-drive"
import { esc, loadJob, measureImage, saveJob, sendEmail, setStatus, siteOrigin, type RenderImage, type RenderJob } from "./renders"
import { brandEmail } from "@/lib/v4/render-email"

/** Gemini takes about 100 MB of inline data per request, and base64 adds a third, so cap the raw total. */
const MAX_REFERENCE_BYTES = 60 * 1024 * 1024

/**
 * Re-reads the job, applies a change and saves it, so a publish or "Paid" made while drafts are
 * running isn't overwritten by an old copy of the job.
 */
async function updateJob(id: string, change: (job: RenderJob) => void) {
  const fresh = await loadJob(id)
  if (!fresh) return null
  change(fresh)
  await saveJob(fresh)
  return fresh
}

export const DEFAULT_VIEWS = ["front exterior view from the street", "interior view of the main living area"]

const guessType = (name: string, type: string) => {
  if (type && type !== "application/octet-stream") return type
  const ext = name.split(".").pop()?.toLowerCase()
  return ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "jpg" || ext === "jpeg" ? "image/jpeg" : type
}

export async function makeDrafts(jobId: string, views: string[] = DEFAULT_VIEWS, extraNote = ""): Promise<{ made: number; errors: string[] }> {
  const job = await loadJob(jobId)
  if (!job) return { made: 0, errors: ["Job not found"] }
  const errors: string[] = []

  const refs: ReferenceFile[] = []
  let total = 0
  for (const f of job.files) {
    const contentType = guessType(f.name, f.contentType)
    if (!GEMINI_INPUT_TYPES.includes(contentType)) continue
    const file = await readStored(job, f.pathname).catch(() => null)
    if (!file) continue
    if (file.bytes.length > 20 * 1024 * 1024) {
      errors.push(`${f.name}: too large to send as a reference (over 20 MB)`)
      continue
    }
    if (total + file.bytes.length > MAX_REFERENCE_BYTES) {
      errors.push(`${f.name}: left out, the references were already at the size limit`)
      continue
    }
    total += file.bytes.length
    refs.push({ bytes: file.bytes, contentType, name: f.name })
  }

  await updateJob(job.id, (j) => setStatus(j, "drafting"))

  let made = 0
  const notes = [job.notes, extraNote].filter(Boolean).join("\n")
  for (const view of views) {
    const result = await draftRender(refs, buildRenderPrompt(notes, view))
    if (!result.ok) {
      errors.push(`${view}: ${result.error}`)
      continue
    }
    for (const img of result.images) {
      const ext = img.contentType.includes("jpeg") ? "jpg" : "png"
      const saved = await put(`renders/drafts/${job.id}/draft.${ext}`, img.bytes, {
        access: "private",
        addRandomSuffix: true,
        contentType: img.contentType,
      })
      const draft: RenderImage = { pathname: saved.pathname, label: view, ...(await measureImage(img.bytes)) }
      // Saved one at a time, so drafts made before a timeout or error aren't lost.
      await updateJob(job.id, (j) => j.drafts.push(draft))
      made++
    }
  }

  const final = (await updateJob(job.id, (j) => setStatus(j, "in-review"))) ?? job
  await notifyDrafts(final, made, errors)
  return { made, errors }
}

async function notifyDrafts(job: RenderJob, made: number, errors: string[]) {
  const to = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const reviewUrl = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  const lines = [
    `${made} draft${made === 1 ? "" : "s"} ready for ${job.client.name}${job.client.business ? ` (${job.client.business})` : ""}.`,
    ...errors.map((e) => `Problem: ${e}`),
    `Review: ${reviewUrl}`,
  ]
  await sendEmail({
    to,
    subject: `Render drafts ready: ${job.client.business || job.client.name} (${job.id})`,
    text: lines.join("\n"),
    html: brandEmail({
      label: "AI drafts",
      title: `${made} draft${made === 1 ? "" : "s"} ready`,
      paragraphs: [`For ${esc(job.client.name)}${job.client.business ? ` (${esc(job.client.business)})` : ""}. Check them against the drawings, then publish the ones that pass.`],
      note: errors.length ? errors.map((e) => `Problem: ${e}`).join(" ") : undefined,
      cta: { href: reviewUrl, label: "Review the drafts" },
    }),
  })
}
