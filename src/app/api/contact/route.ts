/**
 * /v4 contact form → email to Karan via Resend (REST API, no SDK).
 *
 * Env (set in Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY      required — a Resend "sending access" key
 *   CONTACT_FROM_EMAIL  optional — must be on a domain verified in Resend
 *   CONTACT_TO_EMAIL    optional — where enquiries land (defaults to the site email)
 *   BLOB_READ_WRITE_TOKEN  optional — added automatically when a *private* Vercel Blob store is
 *                          connected to the project; each enquiry is then also saved as
 *                          leads/<date>-<name>-<random>.json (browse them in Vercel → Storage).
 *
 * The enquiry counts as received if either the email or the Blob save succeeds, so one
 * service being down never loses a lead. With neither configured the route answers 503 and the
 * form falls back to a pre-filled email.
 */
import { after, NextResponse } from "next/server"
import { z } from "zod"
import { put } from "@vercel/blob"

import { blockBots } from "@/lib/bot-check"
import { homeConfigurator } from "@/content/v4/home-configurator"
import { contactBlock, v4Contact } from "@/content/v4/site"
import { readMatch, sendLead } from "@/lib/meta/capi"

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(40).optional().default(""),
  business: z.string().trim().max(200).optional().default(""),
  topic: z.enum([...contactBlock.form.fields.topic.options, homeConfigurator.form.topic]),
  message: z.string().trim().min(1).max(8000),
  /** Honeypot: hidden from people, bots tend to fill it. */
  website: z.string().max(500).optional().default(""),
})

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

type Enquiry = z.infer<typeof schema>

async function sendEmail(key: string, d: Enquiry, storageNote: string | null): Promise<boolean> {
  const from = process.env.CONTACT_FROM_EMAIL || "Scalr website <website@mail.scalr.co.nz>"
  const to = process.env.CONTACT_TO_EMAIL || v4Contact.email
  const subject = `Enquiry: ${d.topic}${d.business ? ` — ${d.business}` : ""} (${d.name})`
  const rows: [string, string][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Phone", d.phone || "—"],
    ["Business", d.business || "—"],
    ["Topic", d.topic],
  ]
  if (storageNote) rows.push(["Storage", `NOT saved: ${storageNote}`])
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

/** Returns null when saved, otherwise the reason it wasn't. */
async function saveLead(d: Enquiry): Promise<string | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return "storage not configured (no BLOB_READ_WRITE_TOKEN in this deployment)"
  const at = new Date().toISOString()
  const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "lead"
  try {
    await put(
      `leads/${at.slice(0, 10)}-${slug}.json`,
      JSON.stringify({ receivedAt: at, ...d, website: undefined }, null, 2),
      { access: "private", addRandomSuffix: true, contentType: "application/json" }
    )
    return null
  } catch (err) {
    console.error("Blob save error", err)
    return err instanceof Error ? err.message : String(err)
  }
}

export async function POST(request: Request) {
  const bot = await blockBots()
  if (bot) return bot
  const key = process.env.RESEND_API_KEY
  if (!key && !process.env.BLOB_READ_WRITE_TOKEN) {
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

  // Save first so the email can say if storage failed.
  const saveError = await saveLead(d)
  const saved = saveError === null
  const emailed = key ? await sendEmail(key, d, saveError) : false
  if (!emailed && !saved) return NextResponse.json({ error: "Send failed" }, { status: 502 })
  const meta = readMatch(body)
  if (meta) after(() => sendLead(request, "contact", meta, d.email))
  return NextResponse.json({ ok: true })
}
