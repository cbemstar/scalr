/**
 * Client-upload token route for Karan's own finished renders (the studio page). Only a browser
 * signed in to the review page gets a token, and files land under renders/finals/<job>/ so they
 * can only be attached to that job. Large 4K PNGs go straight to private Blob storage.
 */
import { NextResponse } from "next/server"
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"

import { ADMIN_COOKIE, adminToken, blobConfigured, cookieFrom, safeEqual } from "@/lib/v4/renders"

export async function POST(request: Request) {
  if (!blobConfigured()) return NextResponse.json({ error: "Uploads are not configured yet" }, { status: 503 })
  if (!adminToken() || !safeEqual(cookieFrom(request, ADMIN_COOKIE), adminToken())) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  let body: HandleUploadBody
  try {
    body = (await request.json()) as HandleUploadBody
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^renders\/finals\/[0-9]{8}-[0-9a-f]{8}\/[^/]+$/.test(pathname) || pathname.includes("..")) {
          throw new Error("Invalid upload path")
        }
        return {
          allowedContentTypes: ["image/png", "image/jpeg", "image/webp"],
          maximumSizeInBytes: 60 * 1024 * 1024,
          addRandomSuffix: true,
        }
      },
    })
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload failed" }, { status: 400 })
  }
}
