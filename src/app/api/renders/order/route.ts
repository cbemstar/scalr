/**
 * /renders order: saves the job privately, emails Karan the brief, emails the client a
 * receipt, and (when GEMINI_API_KEY and RENDER_AUTO_DRAFT=1 are set) starts AI drafts after the
 * response. Drafts go to Karan only; the client sees nothing until he publishes previews.
 */
import { after, NextResponse } from "next/server"

import { blockBots } from "@/lib/bot-check"
import { makeDrafts } from "@/lib/v4/render-drafts"
import { verifyTurnstileToken } from "@/lib/verify-turnstile"
import {
  blobConfigured,
  esc,
  firstName,
  geminiConfigured,
  newJobId,
  newJobKey,
  packLabel,
  renderOrderSchema,
  saveJob,
  sendEmail,
  siteOrigin,
  sourceLine,
  uploadedFile,
  type RenderJob,
} from "@/lib/v4/renders"

export const maxDuration = 300

function clientIp(request: Request) {
  const cf = request.headers.get("cf-connecting-ip")?.trim()
  if (cf) return cf
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
}

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`

export async function POST(request: Request) {
  const bot = await blockBots()
  if (bot) return bot
  if (!blobConfigured()) return NextResponse.json({ error: "Orders are not configured yet" }, { status: 503 })
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  const parsed = renderOrderSchema.safeParse(body)
  if (!parsed.success) {
    // Name the fields so the form can say what to fix.
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "")))].filter(Boolean)
    return NextResponse.json({ error: "Validation failed", fields }, { status: 422 })
  }
  const o = parsed.data
  if (o.company) return NextResponse.json({ ok: true })

  // Spam check, only when Turnstile is set up (same keys as the contact form).
  if (process.env.TURNSTILE_SECRET_KEY) {
    const ok = o.turnstileToken ? await verifyTurnstileToken(o.turnstileToken, clientIp(request)) : false
    if (!ok) return NextResponse.json({ error: "Spam check failed", fields: ["turnstile"] }, { status: 400 })
  }

  // Trust storage, not the browser, for which files exist and how big they are.
  const files: typeof o.files = []
  for (const f of o.files) {
    const stored = await uploadedFile(f.pathname)
    if (stored) files.push({ ...f, size: stored.size, contentType: stored.contentType || f.contentType })
  }
  if (files.length === 0) return NextResponse.json({ error: "No uploaded files found", fields: ["files"] }, { status: 422 })

  const now = new Date().toISOString()
  const job: RenderJob = {
    id: newJobId(),
    key: newJobKey(),
    createdAt: now,
    updatedAt: now,
    status: "received",
    client: { name: o.name, email: o.email, business: o.business },
    pack: o.pack,
    notes: o.notes,
    files,
    source: o.source,
    drafts: [],
    previews: [],
  }
  try {
    await saveJob(job)
  } catch (err) {
    console.error("Render job save error", err)
    return NextResponse.json({ error: "Could not save your job" }, { status: 502 })
  }

  const autoDraft = geminiConfigured() && process.env.RENDER_AUTO_DRAFT === "1"
  const to = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const reviewUrl = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  const lines = [
    `From: ${o.name}${o.business ? `, ${o.business}` : ""} <${o.email}>`,
    `Pack: ${packLabel[o.pack]}`,
    `Notes: ${o.notes || "(none)"}`,
    `Came from: ${sourceLine(o.source)}`,
    `Files (${files.length}):`,
    ...files.map((f) => `- ${f.name} (${mb(f.size)})`),
    autoDraft ? "AI drafts are being made now; you'll get another email when they're ready." : "AI drafts: run them from the review page.",
    `Review: ${reviewUrl}`,
  ]
  const notified = await sendEmail({
    to,
    replyTo: o.email,
    subject: `New render job: ${o.business || o.name} (${job.id})`,
    text: lines.join("\n"),
    html: `<div style="font:14px/1.55 -apple-system,Segoe UI,sans-serif;color:#111">${lines.map((l) => `<p style="margin:3px 0">${esc(l)}</p>`).join("")}</div>`,
  })
  if (!notified) {
    // The email is how Karan hears about a job; the job list on the review page is the backup.
    console.error(`RENDER JOB ${job.id} SAVED BUT KARAN WAS NOT EMAILED. Check RESEND_API_KEY. Client: ${o.email}`)
  }
  const first = firstName(o.name)
  await sendEmail({
    to: o.email,
    replyTo: to,
    subject: "Got your plans, thanks",
    text: `Hi ${first},\n\nYour files are in. I'll look them over and email you a private preview link, usually within 48 hours on weekdays. If anything's unclear I'll reply to this email.\n\nKaran\nScalr`,
    html: `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><p>Hi ${esc(first)},</p><p>Your files are in. I'll look them over and email you a private preview link, usually within 48 hours on weekdays. If anything's unclear I'll reply to this email.</p><p>Karan<br/>Scalr</p></div>`,
  })

  if (autoDraft) {
    after(async () => {
      try {
        await makeDrafts(job.id)
      } catch (err) {
        console.error("Render auto-draft error", err)
      }
    })
  }
  return NextResponse.json({ ok: true, id: job.id })
}
