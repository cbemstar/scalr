/**
 * /v4 contact form → email to Karan via Resend (REST API, no SDK).
 *
 * Env (set in Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY      required — a Resend "sending access" key
 *   CONTACT_FROM_EMAIL  optional — must be on a domain verified in Resend
 *   CONTACT_TO_EMAIL    optional — where enquiries land (defaults to the site email)
 *
 * Without RESEND_API_KEY the route answers 503 and the form falls back to a pre-filled email.
 */
import { NextResponse } from "next/server"
import { z } from "zod"

import { contactBlock, v4Contact } from "@/content/v4/site"

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  business: z.string().trim().max(200).optional().default(""),
  topic: z.enum(contactBlock.form.fields.topic.options),
  message: z.string().trim().min(1).max(8000),
  /** Honeypot: hidden from people, bots tend to fill it. */
  website: z.string().max(500).optional().default(""),
})

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY
  if (!key) return NextResponse.json({ error: "Email sending is not configured" }, { status: 503 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 422 })

  const d = parsed.data
  // Pretend success for bots so they don't retry.
  if (d.website) return NextResponse.json({ ok: true })

  const from = process.env.CONTACT_FROM_EMAIL || "Scalr website <website@mail.colouringnest.com>"
  const to = process.env.CONTACT_TO_EMAIL || v4Contact.email
  const subject = `Enquiry: ${d.topic}${d.business ? ` — ${d.business}` : ""} (${d.name})`
  const rows: [string, string][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Business", d.business || "—"],
    ["Topic", d.topic],
  ]
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${d.message}\n\n— Sent from the scalr.co.nz contact form. Reply to answer ${d.name} directly.`
  const html = `<table style="font:14px/1.5 sans-serif;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#666">${k}</td><td>${esc(v)}</td></tr>`)
    .join("")}</table><p style="font:15px/1.6 sans-serif;white-space:pre-wrap">${esc(d.message)}</p><p style="font:12px sans-serif;color:#888">Sent from the scalr.co.nz contact form. Reply to answer ${esc(d.name)} directly.</p>`

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: d.email, subject, text, html }),
    })
    if (!res.ok) {
      console.error("Resend send failed", res.status, await res.text().catch(() => ""))
      return NextResponse.json({ error: "Send failed" }, { status: 502 })
    }
  } catch (err) {
    console.error("Resend send error", err)
    return NextResponse.json({ error: "Send failed" }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
