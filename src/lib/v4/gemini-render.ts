/**
 * Draft renders with Google's Gemini image model ("Nano Banana") through the Gemini API.
 *
 * Env:
 *   GEMINI_API_KEY       — paid-tier key from Google AI Studio (aistudio.google.com/apikey).
 *                          Use a paid (billing-enabled) project: on the free tier Google may use
 *                          uploads to improve its models, which isn't OK for clients' plans.
 *   GEMINI_IMAGE_MODEL   — model id; defaults to the Nano Banana 3 id below. Check the id in
 *                          AI Studio's model list before going live.
 *   GEMINI_IMAGE_SIZE    — size of drafts and previews: "1K" | "2K" | "4K" (default "2K", about
 *                          US$0.05 an image on Nano Banana 3, Dec 2026). The 4K file of each approved
 *                          image is only made after the client pays (render-4k.ts), about US$0.11 each.
 *
 * Only images (PNG, JPEG, WEBP) and PDFs are sent as references. CAD/BIM files are kept for
 * Karan to export to an image or PDF first.
 */

const API = "https://generativelanguage.googleapis.com/v1beta/models"
const DEFAULT_MODEL = "gemini-nano-banana-3"

export const GEMINI_INPUT_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf"]

export type ReferenceFile = { bytes: Buffer; contentType: string; name: string }

export type DraftResult = { ok: true; images: { bytes: Buffer; contentType: string }[]; text: string } | { ok: false; error: string }

/** The standing brief every draft gets, before the client's own note. */
export function buildRenderPrompt(clientNotes: string, view: string) {
  return [
    "You are an architectural visualiser making a marketing render for a New Zealand builder.",
    `Create one photorealistic ${view} of the building shown in the attached plans and images.`,
    "Follow the drawings exactly: keep every wall, window, door, roofline and room proportion as drawn. Do not add, remove or move openings.",
    "Use believable New Zealand materials, planting and light. Natural camera lens, eye level unless asked otherwise. No text, labels, logos or watermarks in the image.",
    clientNotes ? `Client brief: ${clientNotes}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

/** The instruction for turning an approved image into its 4K file without changing it. */
export const UPSCALE_PROMPT = [
  "Upscale the attached image to 4K.",
  "Keep it exactly the same picture: the same composition, camera angle, building, materials, colours, light, planting, people and every detail.",
  "Do not add, remove, move or restyle anything. Only increase resolution and fine detail so it holds up in print.",
  "No text, labels, logos or watermarks.",
].join(" ")

const ASPECTS = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"]

/** The supported aspect ratio closest to an image's own shape. */
export function nearestAspect(width?: number, height?: number) {
  if (!width || !height) return "16:9"
  const r = width / height
  return ASPECTS.reduce((best, a) => {
    const [w, h] = a.split(":").map(Number)
    const [bw, bh] = best.split(":").map(Number)
    return Math.abs(Math.log(w / h / r)) < Math.abs(Math.log(bw / bh / r)) ? a : best
  })
}

export async function draftRender(
  refs: ReferenceFile[],
  prompt: string,
  aspectRatio = "16:9",
  imageSize = process.env.GEMINI_IMAGE_SIZE || "2K"
): Promise<DraftResult> {
  const key = process.env.GEMINI_API_KEY
  if (!key) return { ok: false, error: "GEMINI_API_KEY is not set" }
  const model = process.env.GEMINI_IMAGE_MODEL || DEFAULT_MODEL
  const usable = refs.filter((r) => GEMINI_INPUT_TYPES.includes(r.contentType)).slice(0, 6)
  if (usable.length === 0) return { ok: false, error: "No image or PDF reference to send (CAD files need exporting first)" }

  const body = {
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          ...usable.map((r) => ({ inline_data: { mime_type: r.contentType, data: r.bytes.toString("base64") } })),
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
      imageConfig: { aspectRatio, imageSize },
    },
  }

  try {
    const res = await fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => "")
      return { ok: false, error: `Gemini ${res.status}: ${detail.slice(0, 400)}` }
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string; inlineData?: { mimeType: string; data: string } }[] } }[]
    }
    const parts = data.candidates?.[0]?.content?.parts ?? []
    const images = parts
      .filter((p) => p.inlineData?.data)
      .map((p) => ({ bytes: Buffer.from(p.inlineData!.data, "base64"), contentType: p.inlineData!.mimeType || "image/png" }))
    const text = parts
      .map((p) => p.text)
      .filter(Boolean)
      .join("\n")
    if (images.length === 0) return { ok: false, error: `No image returned${text ? `: ${text.slice(0, 300)}` : ""}` }
    return { ok: true, images, text }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}
