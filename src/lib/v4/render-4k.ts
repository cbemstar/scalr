/**
 * Makes the 4K file of each approved image, only once the client has paid, so nothing is spent
 * on 4K before there's money in. Previews and drafts stay at 2K.
 *
 *   - An image that's already 4K (say, a final Karan exported at 4K) is used as it is: no cost.
 *   - Anything smaller is upscaled by Gemini from that exact image, at 4K (about US$0.11 each,
 *     Nano Banana 3, Dec 2026). It's a new render of the same picture, so tiny details can shift;
 *     Karan can compare it on the job page.
 *
 * Runs after the payment webhook, again when the client opens their page, and from the admin
 * button, and skips images that already have a 4K file. A short lock stops two runs paying twice.
 */
import { put } from "@vercel/blob"
import sharp from "sharp"

import { draftRender, GEMINI_INPUT_TYPES, nearestAspect, UPSCALE_PROMPT } from "./gemini-render"
import { readStored } from "./render-drive"
import {
  FOUR_K_LONG_EDGE,
  geminiConfigured,
  isPaid,
  loadJob,
  measureImage,
  renderFinalsPrefix,
  saveJob,
  type RenderJob,
} from "./renders"

const LOCK_MS = 10 * 60 * 1000
/** Inline images sent to Gemini are kept under this size. */
const MAX_INPUT_BYTES = 15 * 1024 * 1024

async function update(id: string, change: (job: RenderJob) => void) {
  const fresh = await loadJob(id)
  if (!fresh) return null
  change(fresh)
  await saveJob(fresh)
  return fresh
}

/** True when a paid job still has images without a 4K file and no run is going. */
export const needsFourK = (job: RenderJob) =>
  isPaid(job) &&
  job.previews.some((p) => !p.fourK) &&
  !(job.fourKStartedAt && Date.now() - +new Date(job.fourKStartedAt) < LOCK_MS)

export async function makeFourK(id: string): Promise<{ made: number; errors: string[] }> {
  const job = await loadJob(id)
  if (!job || !needsFourK(job)) return { made: 0, errors: [] }
  await update(id, (j) => {
    j.fourKStartedAt = new Date().toISOString()
  })
  let made = 0
  const errors: string[] = []
  try {
    for (const [i, p] of job.previews.entries()) {
      if (p.fourK) continue
      const file = await readStored(job, p.pathname)
      if (!file) {
        errors.push(`Image ${i + 1}: file not found`)
        continue
      }
      const size = p.width && p.height ? { width: p.width, height: p.height } : await measureImage(file.bytes)
      let fourK: { pathname: string; width?: number; height?: number }
      if (size.width && size.height && Math.max(size.width, size.height) >= FOUR_K_LONG_EDGE) {
        fourK = { pathname: p.pathname, ...size }
      } else if (!geminiConfigured()) {
        errors.push(`Image ${i + 1}: GEMINI_API_KEY is not set, so no 4K file was made`)
        continue
      } else {
        // Send a format Gemini takes, small enough to go inline.
        let input = { bytes: file.bytes, contentType: file.contentType }
        if (!GEMINI_INPUT_TYPES.includes(input.contentType) || input.contentType === "application/pdf" || input.bytes.length > MAX_INPUT_BYTES) {
          input = { bytes: await sharp(file.bytes).jpeg({ quality: 95 }).toBuffer(), contentType: "image/jpeg" }
        }
        const r = await draftRender([{ ...input, name: `render-${i + 1}` }], UPSCALE_PROMPT, nearestAspect(size.width, size.height), "4K")
        if (!r.ok) {
          errors.push(`Image ${i + 1}: ${r.error}`)
          continue
        }
        const img = r.images[0]
        const ext = img.contentType.includes("jpeg") ? "jpg" : "png"
        const saved = await put(`${renderFinalsPrefix(id)}4k-${i + 1}.${ext}`, img.bytes, {
          access: "private",
          addRandomSuffix: true,
          contentType: img.contentType,
        })
        fourK = { pathname: saved.pathname, ...(await measureImage(img.bytes)) }
      }
      // Saved one at a time, so a timeout keeps what's done and the next run carries on.
      await update(id, (j) => {
        const q = j.previews.find((x) => x.pathname === p.pathname)
        if (q) q.fourK = fourK
      })
      made++
    }
  } finally {
    await update(id, (j) => {
      j.fourKStartedAt = undefined
    })
  }
  if (errors.length) console.error(`Render 4K job ${id}:`, errors.join(" | "))
  return { made, errors }
}
