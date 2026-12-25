/**
 * Serves render images from private storage.
 *   ?job=<id>&i=<n>        client: approved preview n, downscaled and watermarked
 *   ...&full=1[&size=…]    client, once the job is marked paid. size=4k (default): the 4K file made
 *                          after payment, or the original until it's ready (PNG, JPEG and TIFF
 *                          untouched; WebP turned into a lossless PNG). size=hd or web: a smaller
 *                          JPEG (1920 or 1280 px on the long edge), made on the fly at no cost.
 *   ?job=<id>&d=<n>        Karan: draft n, full size, no watermark
 *   ...&w=160 or 800       the same draft small, for the admin's lists and picker. The browser keeps
 *                          it, so a page of drafts doesn't pull every 4K file out of storage again.
 *
 * Once a paid job's files are in Google Drive (render-drive.ts), downloads send the client to the
 * Drive file and views are read from Drive, so nothing big is kept or served from Vercel.
 *
 * The client's key and Karan's admin sign-in come from HttpOnly cookies (set by /api/renders/open
 * and the admin sign-in), so neither sits in an image URL.
 */
import { NextResponse } from "next/server"
import sharp, { type OverlayOptions } from "sharp"

import { isAdmin } from "@/lib/v4/admin-auth"
import { driveDownloadUrl, openDriveFile, openStored, readStored } from "@/lib/v4/render-drive"
import { cookieFrom, isPaid, loadJob, previewCookie, safeEqual } from "@/lib/v4/renders"
import { WATERMARK_BADGE_PNG, WATERMARK_BADGE_SIZE, WATERMARK_TILE_PNG } from "@/lib/v4/watermark-assets"

const PREVIEW_WIDTH = 1400
const ADMIN_WIDTHS = [160, 800]

/** Free smaller sizes clients can pick on download, long edge in pixels. */
const SMALLER: Record<string, { edge: number; quality: number; suffix: string }> = {
  hd: { edge: 1920, quality: 92, suffix: "full-hd" },
  web: { edge: 1280, quality: 85, suffix: "web" },
}

/** Formats print shops and designers take as they are. */
const PRINT_READY: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/tiff": "tif" }

/** A whole buffer as a stream, so big files aren't capped by the buffered response limit. */
const streamOf = (bytes: Buffer) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      const step = 1024 * 1024
      for (let i = 0; i < bytes.length; i += step) c.enqueue(new Uint8Array(bytes.subarray(i, i + step)))
      c.close()
    },
  })

export async function GET(request: Request) {
  const url = new URL(request.url)
  const job = await loadJob(url.searchParams.get("job") || "")
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const draft = url.searchParams.get("d")
  if (draft !== null) {
    if (!isAdmin(request)) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const item = job.drafts[Number(draft)]
    const width = Number(url.searchParams.get("w"))
    if (item && ADMIN_WIDTHS.includes(width)) {
      const stored = await readStored(job, item.pathname)
      const small = stored
        ? await sharp(stored.bytes).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer().catch(() => null)
        : null
      if (small) {
        return new NextResponse(new Uint8Array(small), {
          headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=604800", Vary: "Cookie", "X-Robots-Tag": "noindex" },
        })
      }
    }
    const file = item ? await openStored(job, item.pathname) : null
    if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return new NextResponse(file.stream, {
      headers: {
        "Content-Type": file.contentType,
        ...(file.size ? { "Content-Length": String(file.size) } : {}),
        "Cache-Control": "private, no-store",
      },
    })
  }

  const key = cookieFrom(request, previewCookie(job.id))
  if (!safeEqual(key, job.key)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const index = Number(url.searchParams.get("i"))
  const item = job.previews[index]
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 })

  // Paid jobs get the full-resolution original, no watermark, streamed so 4K files of any size get through.
  if (url.searchParams.get("full") === "1" && isPaid(job)) {
    const name = `scalr-render-${job.id}-${index + 1}`
    const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" }
    // The best file there is: the 4K one once it's made, the approved original until then.
    const best = item.fourK?.pathname || item.pathname
    const size = url.searchParams.get("size") || ""
    const smaller = SMALLER[size]
    // Delivered to Drive: the client downloads straight from there.
    if (item.delivery) {
      const id = size === "hd" ? item.delivery.hd : size === "web" ? item.delivery.web : item.delivery.fourK
      return NextResponse.redirect(driveDownloadUrl(id), { status: 302, headers })
    }
    if (smaller) {
      const source = await readStored(job, best)
      if (!source) return NextResponse.json({ error: "Not found" }, { status: 404 })
      const jpg = await sharp(source.bytes)
        .resize({ width: smaller.edge, height: smaller.edge, fit: "inside", withoutEnlargement: true })
        .keepIccProfile()
        .jpeg({ quality: smaller.quality, mozjpeg: true })
        .toBuffer()
      return new NextResponse(streamOf(jpg), {
        headers: {
          ...headers,
          "Content-Type": "image/jpeg",
          "Content-Length": String(jpg.length),
          "Content-Disposition": `attachment; filename="${name}-${smaller.suffix}.jpg"`,
        },
      })
    }
    const original = await openStored(job, best)
    if (!original) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const ext = PRINT_READY[original.contentType]
    if (ext) {
      return new NextResponse(original.stream, {
        headers: {
          ...headers,
          "Content-Type": original.contentType,
          ...(original.size ? { "Content-Length": String(original.size) } : {}),
          "Content-Disposition": `attachment; filename="${name}${item.fourK ? "-4k" : ""}.${ext}"`,
        },
      })
    }
    // WebP and anything else: the same pixels as a lossless PNG, colour profile kept.
    const bytes = Buffer.from(await new Response(original.stream).arrayBuffer())
    const png = await sharp(bytes).keepIccProfile().png({ compressionLevel: 6 }).toBuffer()
    return new NextResponse(streamOf(png), {
      headers: {
        ...headers,
        "Content-Type": "image/png",
        "Content-Length": String(png.length),
        "Content-Disposition": `attachment; filename="${name}${item.fourK ? "-4k" : ""}.png"`,
      },
    })
  }

  // Paid and delivered: the on-page view is the Web-size file in Drive.
  if (isPaid(job) && item.delivery) {
    const web = await openDriveFile(item.delivery.web)
    if (web) {
      return new NextResponse(web.stream, {
        headers: { "Content-Type": web.contentType, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
      })
    }
  }

  const file = await readStored(job, item.pathname)
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const resized = sharp(file.bytes).resize({ width: PREVIEW_WIDTH, withoutEnlargement: true })
  // Paid: the on-page view is unlocked too, so no watermark.
  if (isPaid(job)) {
    const clean = await resized.jpeg({ quality: 85 }).toBuffer()
    return new NextResponse(new Uint8Array(clean), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
    })
  }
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
