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
import sharp from "sharp"

import { ADMIN_COOKIE, adminToken, cookieFrom, isPaid, loadJob, previewCookie, readPrivateBlob, safeEqual } from "@/lib/v4/renders"

const PREVIEW_WIDTH = 1400

function watermarkSvg(width: number, height: number) {
  const rows: string[] = []
  const step = 220
  for (let y = -height; y < height * 2; y += step) {
    for (let x = -width; x < width * 2; x += step * 2.2) {
      rows.push(`<text x="${x}" y="${y}" transform="rotate(-24 ${x} ${y})">PREVIEW · SCALR</text>`)
    }
  }
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffffff" fill-opacity="0.32" stroke="#000000" stroke-opacity="0.12" stroke-width="1">${rows.join("")}</g></svg>`
  )
}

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
  const out = await sharp(data)
    .composite([{ input: watermarkSvg(info.width, info.height), top: 0, left: 0 }])
    .jpeg({ quality: 72 })
    .toBuffer()
  return new NextResponse(new Uint8Array(out), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=300", "X-Robots-Tag": "noindex" },
  })
}
