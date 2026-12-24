#!/usr/bin/env node
/**
 * Makes short video clips with Google's Gemini Omni Flash video model from job files in
 * video-jobs/queue/*.json, and saves them in video-jobs/out/<job>/. Runs in GitHub Actions
 * (.github/workflows/generate-videos.yml), which supplies GEMINI_API_KEY from a repository secret.
 *
 * Veo is no longer offered on Gemini API keys (Google moved API video generation to Gemini Omni
 * Flash in 2026), so this uses gemini-omni-1.2-flash through the Interactions API.
 *
 * A job file:
 *   {
 *     "model": "gemini-omni-1.2-flash",   // optional
 *     "resolution": "720p",                // 360p, 720p, 1080p or 4k
 *     "aspectRatio": "16:9",               // 16:9 or 9:16
 *     "clips": [
 *       { "name": "elevation-to-street", "seconds": 8, "prompt": "…",
 *         "firstFrame": "video-jobs/in/elevation.jpg", "lastFrame": "video-jobs/in/street-render.jpg" }
 *     ]
 *   }
 *
 * A clip whose output file already exists is skipped, so re-running never pays twice.
 * At most MAX_SECONDS of new video per run. Input images must live under video-jobs/.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const queue = path.join(root, "video-jobs/queue")
const outRoot = path.join(root, "video-jobs/out")
const key = process.env.GEMINI_API_KEY
const MAX_SECONDS = Number(process.env.MAX_SECONDS || 60)
const API = "https://generativelanguage.googleapis.com/v1beta"
const MODELS = /^gemini-omni-[0-9.]+-flash$/
const RES = new Set(["360p", "720p", "1080p", "4k"])
// Rough USD per second of output (Google's paid tier, Dec 2026), for the run summary only.
const PRICE = { "360p": 0.023, "720p": 0.07, "1080p": 0.104, "4k": 0.209 }

const mime = (p) => ({ ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" })[path.extname(p).toLowerCase()]
const safeName = (s) => String(s).replace(/[^a-z0-9._-]+/gi, "-").slice(0, 80)
function imagePart(rel) {
  const abs = path.resolve(root, rel)
  if (!abs.startsWith(path.join(root, "video-jobs") + path.sep) || !mime(abs) || !existsSync(abs)) {
    throw new Error(`input ${rel} must be a .png/.jpg/.webp under video-jobs/`)
  }
  return { type: "image", mime_type: mime(abs), data: readFileSync(abs).toString("base64") }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function makeClip(model, clip, resolution, aspectRatio) {
  const parts = []
  let prompt = String(clip.prompt || "").slice(0, 4000)
  if (clip.firstFrame) { parts.push(imagePart(clip.firstFrame)); prompt = `<FIRST_FRAME> ${prompt}` }
  if (clip.lastFrame) { parts.push(imagePart(clip.lastFrame)); prompt = `${prompt} <LAST_FRAME>` }
  parts.push({ type: "text", text: prompt })
  const body = {
    model,
    input: parts.length > 1 ? parts : prompt,
    response_format: { type: "video", aspect_ratio: aspectRatio, resolution, duration: `${clip.seconds}s`, delivery: "uri" },
  }
  const res = await fetch(`${API}/interactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Gemini ${res.status} ${(await res.text()).slice(0, 400)}`)
  const data = await res.json()
  const videos = (data.steps ?? []).filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).filter((c) => c.type === "video")
  const v = videos[videos.length - 1]
  if (!v) throw new Error(`no video returned: ${JSON.stringify(data).slice(0, 300)}`)
  if (v.data) return Buffer.from(v.data, "base64")
  const fileId = String(v.uri).split("files/")[1]?.split(/[?:]/)[0]
  if (!fileId) throw new Error(`unexpected video uri ${v.uri}`)
  for (let i = 0; i < 60; i++) {
    const f = await (await fetch(`${API}/files/${fileId}`, { headers: { "x-goog-api-key": key } })).json()
    if (f.state === "ACTIVE") break
    if (f.state === "FAILED") throw new Error("video file failed")
    await sleep(5000)
  }
  const dl = await fetch(`${API}/files/${fileId}:download?alt=media`, { headers: { "x-goog-api-key": key } })
  if (!dl.ok) throw new Error(`download ${dl.status}`)
  return Buffer.from(await dl.arrayBuffer())
}

const summary = []
let seconds = 0, cost = 0
const files = existsSync(queue) ? readdirSync(queue).filter((f) => f.endsWith(".json")).sort() : []
for (const file of files) {
  const job = JSON.parse(readFileSync(path.join(queue, file), "utf8"))
  const jobName = safeName(path.basename(file, ".json"))
  const model = job.model || "gemini-omni-1.2-flash"
  if (!MODELS.test(model)) throw new Error(`${file}: ${model} isn't a Gemini Omni Flash model`)
  const resolution = RES.has(job.resolution) ? job.resolution : "720p"
  const aspectRatio = job.aspectRatio === "9:16" ? "9:16" : "16:9"
  for (const clip of job.clips ?? []) {
    const name = safeName(clip.name)
    const secs = Math.min(15, Math.max(3, Math.round(Number(clip.seconds) || 8)))
    clip.seconds = secs
    const out = path.join(outRoot, jobName, `${name}.mp4`)
    if (existsSync(out)) { summary.push(`- ${jobName}/${name}: already made, skipped`); continue }
    if (seconds + secs > MAX_SECONDS) { summary.push(`- ${jobName}/${name}: not made, over the ${MAX_SECONDS}-second limit for one run`); continue }
    if (!key) { console.error("GEMINI_API_KEY isn't set."); process.exit(1) }
    try {
      const bytes = await makeClip(model, clip, resolution, aspectRatio)
      mkdirSync(path.dirname(out), { recursive: true })
      writeFileSync(out, bytes)
      seconds += secs; cost += secs * (PRICE[resolution] ?? 0)
      summary.push(`- ${jobName}/${name}.mp4: made (${model}, ${resolution}, ${secs}s, ${Math.round(bytes.length / 1024)} KB)`)
    } catch (err) {
      summary.push(`- ${jobName}/${name}: failed, ${err instanceof Error ? err.message : err}`)
    }
  }
}
const text = `Video seconds made: ${seconds}. Estimated cost: about US$${cost.toFixed(2)}.\n${summary.join("\n")}\n`
console.log(text)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Generated videos\n\n${text}`)
