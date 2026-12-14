/**
 * Client-upload token route for the /ai-renders dropzone (@vercel/blob/client `upload`).
 * Files go straight from the browser to private Blob storage under renders/uploads/, so large
 * CAD files never pass through this function. Needs BLOB_READ_WRITE_TOKEN.
 */
import { NextResponse } from "next/server"
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"

import { blobConfigured, RENDER_CONTENT_TYPES, RENDER_MAX_BYTES, RENDER_UPLOAD_PREFIX } from "@/lib/v4/renders"

export async function POST(request: Request) {
  if (!blobConfigured()) return NextResponse.json({ error: "Uploads are not configured yet" }, { status: 503 })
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
        if (!pathname.startsWith(RENDER_UPLOAD_PREFIX) || pathname.includes("..")) {
          throw new Error("Invalid upload path")
        }
        return {
          allowedContentTypes: RENDER_CONTENT_TYPES,
          maximumSizeInBytes: RENDER_MAX_BYTES,
          addRandomSuffix: true,
        }
      },
    })
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload failed" }, { status: 400 })
  }
}
