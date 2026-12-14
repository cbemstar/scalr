#!/usr/bin/env node
/**
 * Makes the photoreal "after" images for the /ai-renders before/after examples.
 *
 *   GEMINI_API_KEY=... node scripts/render-examples.mjs            # every pending pair
 *   GEMINI_API_KEY=... node scripts/render-examples.mjs street      # ids containing "street"
 *
 * For each pair in src/content/v4/render-examples.json without an `after`, it rasterises the
 * `before` drawing (sharp), sends it to Gemini with the pair's `brief`, saves the image to
 * public/<output>, and writes `after` back into the JSON. Review each image before committing:
 * re-run a pair to get a different take. Cost: about US$0.11 per 4K image (Dec 2026 pricing).
 */
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const dataPath = path.join(root, "src/content/v4/render-examples.json")
const key = process.env.GEMINI_API_KEY
const model = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3"
const size = process.env.GEMINI_IMAGE_SIZE || "4K"
if (!key) {
  console.error("Set GEMINI_API_KEY (paid tier) first.")
  process.exit(1)
}

const filter = process.argv[2] || ""
const items = JSON.parse(readFileSync(dataPath, "utf8"))
const todo = items.filter((i) => i.brief && i.output && (!i.after || filter) && i.id.includes(filter))
if (todo.length === 0) console.log("Nothing to render.")

for (const item of todo) {
  const drawing = await sharp(path.join(root, "public", item.before.src)).resize({ width: 2000 }).flatten({ background: "#ffffff" }).png().toBuffer()
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: item.brief }, { inline_data: { mime_type: "image/png", data: drawing.toString("base64") } }] }],
      generationConfig: { responseModalities: ["IMAGE", "TEXT"], imageConfig: { aspectRatio: "16:10", imageSize: size } },
    }),
  })
  if (!res.ok) {
    console.error(`${item.id}: Gemini ${res.status} ${(await res.text()).slice(0, 300)}`)
    continue
  }
  const data = await res.json()
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
  if (!part) {
    console.error(`${item.id}: no image returned`)
    continue
  }
  const out = await sharp(Buffer.from(part.inlineData.data, "base64")).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
  writeFileSync(path.join(root, "public", item.output), out)
  item.after = { src: `/${item.output}`, alt: item.afterAlt || `${item.afterLabel} made from the ${item.beforeLabel.toLowerCase()}` }
  console.log(`${item.id}: saved public/${item.output} (${Math.round(out.length / 1024)} KB)`)
}

// Photoreal pairs first, so the hero and the slider lead with them.
items.sort((a, b) => Number(Boolean(b.after && !b.after.src.endsWith(".svg"))) - Number(Boolean(a.after && !a.after.src.endsWith(".svg"))))
writeFileSync(dataPath, JSON.stringify(items, null, 2) + "\n")
