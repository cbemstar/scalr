/**
 * Makes AI drafts for a render job and saves them privately for Karan's review. Drafts never go
 * to the client directly: Karan picks which ones become watermarked previews (admin "publish").
 */
import { put } from "@vercel/blob"

import { buildRenderPrompt, draftRender, GEMINI_INPUT_TYPES, type ReferenceFile } from "./gemini-render"
import { esc, loadJob, readPrivateBlob, saveJob, sendEmail, siteOrigin, type RenderJob } from "./renders"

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
  for (const f of job.files) {
    const contentType = guessType(f.name, f.contentType)
    if (!GEMINI_INPUT_TYPES.includes(contentType)) continue
    if (f.size > 20 * 1024 * 1024) {
      errors.push(`${f.name}: too large to send as a reference (over 20 MB)`)
      continue
    }
    const file = await readPrivateBlob(f.pathname).catch(() => null)
    if (file) refs.push({ bytes: file.bytes, contentType, name: f.name })
  }

  job.status = "drafting"
  await saveJob(job)

  let made = 0
  const notes = [job.notes, extraNote].filter(Boolean).join("\n")
  for (const view of views) {
    const result = await draftRender(refs, buildRenderPrompt(notes, view))
    if (!result.ok) {
      errors.push(`${view}: ${result.error}`)
      continue
    }
    for (const img of result.images) {
      const n = job.drafts.length + 1
      const ext = img.contentType.includes("jpeg") ? "jpg" : "png"
      const saved = await put(`renders/drafts/${job.id}/${String(n).padStart(2, "0")}.${ext}`, img.bytes, {
        access: "private",
        addRandomSuffix: true,
        contentType: img.contentType,
      })
      job.drafts.push({ pathname: saved.pathname, label: view })
      made++
    }
  }

  job.status = "in-review"
  await saveJob(job)
  await notifyDrafts(job, made, errors)
  return { made, errors }
}

async function notifyDrafts(job: RenderJob, made: number, errors: string[]) {
  const to = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const reviewUrl = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  const lines = [
    `${made} draft${made === 1 ? "" : "s"} ready for ${job.client.name}${job.client.business ? ` (${job.client.business})` : ""}.`,
    ...errors.map((e) => `Problem: ${e}`),
    `Review: ${reviewUrl} (needs your admin token)`,
  ]
  await sendEmail({
    to,
    subject: `Render drafts ready: ${job.client.business || job.client.name} (${job.id})`,
    text: lines.join("\n"),
    html: `<div style="font:14px/1.55 -apple-system,Segoe UI,sans-serif;color:#111">${lines.map((l) => `<p style="margin:4px 0">${esc(l)}</p>`).join("")}</div>`,
  })
}
