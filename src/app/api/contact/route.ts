/**
 * /v4 contact form → email to Karan via Resend (REST API, no SDK).
 *
 * Env (set in Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY      required — a Resend "sending access" key
 *   CONTACT_FROM_EMAIL  optional — must be on a domain verified in Resend
 *   CONTACT_TO_EMAIL    optional — where enquiries land (defaults to the site email)
 *   AIRTABLE_PAT, AIRTABLE_BASE_ID   optional — also save each enquiry as a lead in Airtable
 *   AIRTABLE_LEADS_TABLE             optional — table name (default "Leads")
 *
 * Leads table fields (create them in Airtable; names must match):
 *   Name, Email, Business, Topic, Message (long text), Status (single select), Source (single line).
 *   Add a "Created time" field yourself if you want a received date.
 *
 * The enquiry counts as received if either the email or the Airtable save succeeds, so one
 * service being down never loses a lead. With neither configured the route answers 503 and the
 * form falls back to a pre-filled email.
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

type Enquiry = z.infer<typeof schema>

async function sendEmail(key: string, d: Enquiry): Promise<boolean> {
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
    if (!res.ok) console.error("Resend send failed", res.status, await res.text().catch(() => ""))
    return res.ok
  } catch (err) {
    console.error("Resend send error", err)
    return false
  }
}

async function saveLead(token: string, baseId: string, d: Enquiry): Promise<boolean> {
  const table = process.env.AIRTABLE_LEADS_TABLE || "Leads"
  try {
    const res = await fetch(
      `https://api.airtable.com/v0/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          // typecast lets Airtable add new single-select options (Status, Topic) on the fly.
          typecast: true,
          records: [
            {
              fields: {
                Name: d.name,
                Email: d.email,
                Business: d.business,
                Topic: d.topic,
                Message: d.message,
                Status: "New",
                Source: "Website form",
              },
            },
          ],
        }),
      }
    )
    if (!res.ok) console.error("Airtable save failed", res.status, await res.text().catch(() => ""))
    return res.ok
  } catch (err) {
    console.error("Airtable save error", err)
    return false
  }
}

export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY
  const airtableToken = process.env.AIRTABLE_PAT
  const airtableBase = process.env.AIRTABLE_BASE_ID
  const hasAirtable = Boolean(airtableToken && airtableBase)
  if (!key && !hasAirtable) {
    return NextResponse.json({ error: "Enquiry delivery is not configured" }, { status: 503 })
  }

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

  const [emailed, saved] = await Promise.all([
    key ? sendEmail(key, d) : Promise.resolve(false),
    hasAirtable ? saveLead(airtableToken!, airtableBase!, d) : Promise.resolve(false),
  ])
  if (!emailed && !saved) return NextResponse.json({ error: "Send failed" }, { status: 502 })
  return NextResponse.json({ ok: true })
}
