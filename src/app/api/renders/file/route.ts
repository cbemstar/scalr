/**
 * Serves render images from private storage.
 *   ?job=<id>&i=<n>        client: approved preview n, downscaled and watermarked
 *   ...&full=1             client, once the job is marked paid: the original file
 *   ?job=<id>&d=<n>        Karan: draft n, full size, no watermark
 *
 * The client's key and Karan's token come from HttpOnly cookies (set by /api/renders/open and
 * the review page), so neither sits in an image URL.
 */
import { NextResponse } from "next/server"
import sharp, { type OverlayOptions } from "sharp"

import { ADMIN_COOKIE, adminToken, cookieFrom, isPaid, loadJob, previewCookie, readPrivateBlob, safeEqual } from "@/lib/v4/renders"
import { WATERMARK_BADGE_PNG, WATERMARK_BADGE_SIZE, WATERMARK_TILE_PNG } from "@/lib/v4/watermark-assets"

const PREVIEW_WIDTH = 1400

export async function GET(request: Request) {
  const url = new URL(request.url)
  const job = await loadJob(url.searchParams.get("job") || "")
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const token = cookieFrom(request, ADMIN_COOKIE)
  const draft = url.searchParams.get("d")
  if (draft !== null) {
    if (!safeEqual(token, adminToken())) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const item = job.drafts[Number(draft)]
    const file = item ? await readPrivateBlob(item.pathname) : null
    if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return new NextResponse(new Uint8Array(file.bytes), {
      headers: { "Content-Type": file.contentType, "Cache-Control": "private, no-store" },
    })
  }

  const key = cookieFrom(request, previewCookie(job.id))
  if (!safeEqual(key, job.key)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const item = job.previews[Number(url.searchParams.get("i"))]
  const file = item ? await readPrivateBlob(item.pathname) : null
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 })

  // Paid jobs get the original file, no watermark.
  if (url.searchParams.get("full") === "1" && isPaid(job)) {
    const ext = file.contentType.includes("jpeg") ? "jpg" : file.contentType.includes("webp") ? "webp" : "png"
    return new NextResponse(new Uint8Array(file.bytes), {
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `attachment; filename="scalr-render-${job.id}-${Number(url.searchParams.get("i")) + 1}.${ext}"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    })
  }

  const resized = sharp(file.bytes).resize({ width: PREVIEW_WIDTH, withoutEnlargement: true })
  const { data, info } = await resized.toBuffer({ resolveWithObject: true })
  // Branded marks across the whole image, plus a corner badge, baked into the pixels.
  const layers: OverlayOptions[] = [{ input: WATERMARK_TILE_PNG, tile: true, top: 0, left: 0 }]
  const pad = 24
  if (info.width > WATERMARK_BADGE_SIZE.width + pad * 2 && info.height > WATERMARK_BADGE_SIZE.height + pad * 2) {
    layers.push({
      input: WATERMARK_BADGE_PNG,
      top: info.height - WATERMARK_BADGE_SIZE.height - pad,
      left: info.width - WATERMARK_BADGE_SIZE.width - pad,
    })
  }
  const out = await sharp(data).composite(layers).jpeg({ quality: 72 }).toBuffer()
  return new NextResponse(new Uint8Array(out), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=300", "X-Robots-Tag": "noindex" },
  })
}
