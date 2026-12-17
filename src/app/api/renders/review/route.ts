/**
 * The client's actions on their review page, gated by the job's key cookie:
 *   POST { job, action: "comment", text, image }   add a comment (image = preview pathname or "")
 *   POST { job, action: "approve" }                approve the current previews, which opens checkout
 * Karan gets an email for each, so he can reply from the review page.
 */
import { NextResponse } from "next/server"
import { z } from "zod"

import {
  cookieFrom,
  esc,
  isPaid,
  loadJob,
  newCommentId,
  previewCookie,
  RENDER_COMMENT_MAX,
  RENDER_COMMENTS_PER_JOB,
  safeEqual,
  saveJob,
  sendEmail,
  setStatus,
  siteOrigin,
} from "@/lib/v4/renders"
import { brandEmail } from "@/lib/v4/render-email"

const schema = z.discriminatedUnion("action", [
  z.object({
    job: z.string().max(40),
    action: z.literal("comment"),
    text: z.string().trim().min(1).max(RENDER_COMMENT_MAX),
    image: z.string().max(300).optional().default(""),
  }),
  z.object({ job: z.string().max(40), action: z.literal("approve") }),
])

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 })

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  const body = parsed.data
  const job = await loadJob(body.job)
  if (!job || !safeEqual(cookieFrom(request, previewCookie(job.id)), job.key) || job.previews.length === 0) return notFound()

  const karan = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
  const adminLink = `${siteOrigin()}/api/renders/admin?job=${job.id}`
  const who = job.client.business || job.client.name

  if (body.action === "comment") {
    const comments = (job.comments ??= [])
    if (comments.length >= RENDER_COMMENTS_PER_JOB) return NextResponse.json({ error: "Too many comments" }, { status: 429 })
    const image = job.previews.some((p) => p.pathname === body.image) ? body.image : ""
    const label = job.previews.find((p) => p.pathname === image)?.label
    comments.push({ id: newCommentId(), at: new Date().toISOString(), from: "client", image, text: body.text })
    await saveJob(job)
    await sendEmail({
      to: karan,
      subject: `New comment from ${who}`,
      text: `${who} commented${label ? ` on "${label}"` : ""}:\n\n${body.text}\n\nReply here: ${adminLink}`,
      html: brandEmail({
        label: "Client comment",
        title: `New comment from ${who}`,
        paragraphs: [label ? `On &ldquo;${esc(label)}&rdquo;:` : "A general comment:"],
        quote: body.text,
        cta: { href: adminLink, label: "Reply on the job page" },
      }),
    })
    return NextResponse.json({ ok: true })
  }

  // approve
  if (isPaid(job)) return NextResponse.json({ ok: true })
  if (!job.approvedAt) {
    job.approvedAt = new Date().toISOString()
    setStatus(job, "approved")
    await saveJob(job)
    await sendEmail({
      to: karan,
      subject: `Approved: ${who}`,
      text: `${who} approved the previews for job ${job.id}. They can pay now.\n${adminLink}`,
      html: brandEmail({
        label: "Approved",
        title: `${who} approved the previews`,
        paragraphs: [`Job ${esc(job.id)} is approved, so they can pay now.`],
        cta: { href: adminLink, label: "Open the job" },
      }),
    })
  }
  return NextResponse.json({ ok: true })
}
