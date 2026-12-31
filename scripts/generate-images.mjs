#!/usr/bin/env node
/**
 * Makes images with Google's Gemini image models (Nano Banana) from job files in
 * image-jobs/queue/*.json, and saves them in image-jobs/out/<job>/. Runs in GitHub Actions
 * (.github/workflows/generate-images.yml), which supplies GEMINI_API_KEY from a repository
 * secret, so the key never sits in chat, files or a developer's machine.
 *
 * A job file:
 *   {
 *     "model": "gemini-3-pro-image",          // optional, per job
 *     "size": "2K",                            // 1K, 2K or 4K
 *     "aspectRatio": "3:2",
 *     "images": [
 *       { "name": "g1-render", "prompt": "…", "inputs": ["image-jobs/in/g1-drawing.jpg"] }
 *     ]
 *   }
 *
 * An image whose output file already exists is skipped, so re-running never pays twice.
 * At most MAX_IMAGES new images per run. Input images must live under image-jobs/.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const queue = path.join(root, "image-jobs/queue")
const outRoot = path.join(root, "image-jobs/out")
const key = process.env.GEMINI_API_KEY
const MAX_IMAGES = Number(process.env.MAX_IMAGES || 12)
const DEFAULT_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3-pro-image"
const MODELS = /^gemini-[a-z0-9.-]*(image|nano-banana)[a-z0-9.-]*$/
const SIZES = new Set(["1K", "2K", "4K"])
const RATIOS = new Set(["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"])
// Rough USD per output image on Google's paid tier (pricing page, Dec 2026), for the run summary only.
const PRICE = {
  "gemini-nano-banana-3": { "1K": 0.034, "2K": 0.051, "4K": 0.113 },
  "gemini-3-pro-image": { "1K": 0.134, "2K": 0.134, "4K": 0.24 },
  "gemini-3.1-flash-image": { "1K": 0.067, "2K": 0.101, "4K": 0.151 },
}

// A job with no images (like actions-check.json) only checks that Actions can start, so it needs no key.
function requireKey() {
  if (!key) {
    console.error("GEMINI_API_KEY isn't set. Add it as a repository secret (Settings → Secrets and variables → Actions).")
    process.exit(1)
  }
}

const mime = (p) => ({ ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" })[path.extname(p).toLowerCase()]
const safeName = (s) => String(s).replace(/[^a-z0-9._-]+/gi, "-").slice(0, 80)

function inputPart(rel) {
  const abs = path.resolve(root, rel)
  if (!abs.startsWith(path.join(root, "image-jobs") + path.sep) || !mime(abs) || !existsSync(abs)) {
    throw new Error(`input ${rel} must be a .png/.jpg/.webp under image-jobs/`)
  }
  return { inline_data: { mime_type: mime(abs), data: readFileSync(abs).toString("base64") } }
}

async function generate(model, parts, size, aspectRatio) {
  // The current documented request shape first; older API versions take imageConfig instead.
  const shapes = [
    ["v1", { responseModalities: ["TEXT", "IMAGE"], responseFormat: { image: { aspectRatio, imageSize: size } } }],
    ["v1beta", { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio, imageSize: size } }],
  ]
  let last = ""
  for (const [ver, generationConfig] of shapes) {
    const res = await fetch(`https://generativelanguage.googleapis.com/${ver}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig }),
    })
    if (res.ok) {
      const data = await res.json()
      const imgs = (data.candidates?.[0]?.content?.parts ?? []).filter((p) => (p.inlineData ?? p.inline_data)?.data && !p.thought)
      const img = imgs.length ? imgs[imgs.length - 1].inlineData ?? imgs[imgs.length - 1].inline_data : null
      if (!img) throw new Error(`no image returned (${data.candidates?.[0]?.finishReason ?? "unknown reason"})`)
      return { bytes: Buffer.from(img.data, "base64"), type: img.mimeType ?? img.mime_type ?? "image/png" }
    }
    last = `${res.status} ${(await res.text()).slice(0, 300)}`
    // Only a request-shape error (not billed) is worth the second try; anything else stops here.
    if (res.status !== 400 && res.status !== 404) break
  }
  throw new Error(`Gemini ${last}`)
}

const summary = []
let made = 0
let cost = 0
const files = existsSync(queue) ? readdirSync(queue).filter((f) => f.endsWith(".json")).sort() : []
if (files.length === 0) console.log("No job files in image-jobs/queue.")

for (const file of files) {
  const job = JSON.parse(readFileSync(path.join(queue, file), "utf8"))
  const jobName = safeName(path.basename(file, ".json"))
  const model = job.model || DEFAULT_MODEL
  if (!MODELS.test(model)) throw new Error(`${file}: ${model} isn't a Gemini image model`)
  for (const item of job.images ?? []) {
    const name = safeName(item.name)
    const size = SIZES.has(item.size || job.size) ? item.size || job.size : "2K"
    const ratio = RATIOS.has(item.aspectRatio || job.aspectRatio) ? item.aspectRatio || job.aspectRatio : "3:2"
    const dir = path.join(outRoot, jobName)
    if (["png", "jpg", "webp"].some((e) => existsSync(path.join(dir, `${name}.${e}`)))) {
      summary.push(`- ${jobName}/${name}: already made, skipped`)
      continue
    }
    if (made >= MAX_IMAGES) {
      summary.push(`- ${jobName}/${name}: not made, over the ${MAX_IMAGES}-image limit for one run`)
      continue
    }
    requireKey()
    try {
      const parts = [{ text: String(item.prompt || "").slice(0, 8000) }, ...(item.inputs ?? []).slice(0, 4).map(inputPart)]
      const img = await generate(model, parts, size, ratio)
      const ext = img.type.includes("jpeg") ? "jpg" : img.type.includes("webp") ? "webp" : "png"
      mkdirSync(dir, { recursive: true })
      writeFileSync(path.join(dir, `${name}.${ext}`), img.bytes)
      made++
      cost += PRICE[model]?.[size] ?? 0
      summary.push(`- ${jobName}/${name}.${ext}: made (${model}, ${size}, ${Math.round(img.bytes.length / 1024)} KB)`)
    } catch (err) {
      summary.push(`- ${jobName}/${name}: failed, ${err instanceof Error ? err.message : err}`)
    }
  }
}

const text = `Images made: ${made}. Estimated cost: about US$${cost.toFixed(2)}.\n${summary.join("\n")}\n`
console.log(text)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Generated images\n\n${text}`)
