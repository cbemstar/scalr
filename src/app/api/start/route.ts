/**
 * "Start here" questionnaire → a pre-call brief emailed to Karan (Resend) and the raw answers
 * saved privately to Vercel Blob as leads/start-<date>-<name>-<random>.json.
 *
 * Same env and fallbacks as /api/contact: the lead counts as received if either the email or
 * the Blob save succeeds; with neither configured the route answers 503.
 */
import { after, NextResponse } from "next/server"
import { put } from "@vercel/blob"

import { blockBots } from "@/lib/bot-check"
import { v4Contact } from "@/content/v4/site"
import { readMatch, sendLead } from "@/lib/meta/capi"
import { buildBrief, startSchema, type StartAnswers } from "@/lib/v4/start-brief"

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

async function saveLead(a: StartAnswers, brief: ReturnType<typeof buildBrief>): Promise<string | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return "storage not configured (no BLOB_READ_WRITE_TOKEN in this deployment)"
  const at = new Date().toISOString()
  const slug =
    (a.business || a.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "lead"
  try {
    await put(
      `leads/start-${at.slice(0, 10)}-${slug}.json`,
      JSON.stringify(
        {
          receivedAt: at,
          source: "start",
          ...a,
          company: undefined,
          fit: brief.fit,
          score: brief.score,
          plan: brief.plan,
        },
        null,
        2
      ),
      {
        access: "private",
        addRandomSuffix: true,
        contentType: "application/json",
      }
    )
    return null
  } catch (err) {
    console.error("Blob save error", err)
    return err instanceof Error ? err.message : String(err)
  }
}

async function sendBrief(
  key: string,
  a: StartAnswers,
  brief: ReturnType<typeof buildBrief>,
  storageNote: string | null
) {
  const from = process.env.CONTACT_FROM_EMAIL || "Scalr website <website@mail.scalr.co.nz>"
  const to = process.env.CONTACT_TO_EMAIL || v4Contact.email
  const sections = [
    {
      title: "Fit",
      lines: [`${brief.fit} (${brief.score}/100) · suggested: ${brief.plan}`],
    },
    ...brief.sections,
  ]
  if (storageNote) sections.push({ title: "Storage", lines: [`NOT saved: ${storageNote}`] })
  const footer = `Sent from the scalr.co.nz Start here questionnaire. Reply to answer ${a.name} directly.`
  const text = `${sections.map((s) => `${s.title.toUpperCase()}\n${s.lines.map((l) => `- ${l}`).join("\n")}`).join("\n\n")}\n\n— ${footer}`
  const html = `<div style="font:14px/1.55 -apple-system,Segoe UI,sans-serif;color:#111;max-width:640px">${sections
    .map(
      (s) =>
        `<h3 style="font-size:15px;margin:18px 0 6px">${esc(s.title)}</h3><ul style="margin:0;padding-left:18px">${s.lines
          .map((l) => `<li style="margin:3px 0">${esc(l)}</li>`)
          .join("")}</ul>`
    )
    .join("")}<p style="font-size:12px;color:#888;margin-top:20px">${esc(footer)}</p></div>`
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: a.contactEmail,
        subject: brief.subject,
        text,
        html,
      }),
    })
    if (!res.ok) console.error("Resend send failed", res.status, await res.text().catch(() => ""))
    return res.ok
  } catch (err) {
    console.error("Resend send error", err)
    return false
  }
}

export async function POST(request: Request) {
  const bot = await blockBots()
  if (bot) return bot
  const key = process.env.RESEND_API_KEY
  if (!key && !process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Lead delivery is not configured" }, { status: 503 })
  }
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  const parsed = startSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 422 })

  const a = parsed.data
  if (a.company) return NextResponse.json({ ok: true })

  const brief = buildBrief(a)
  const saveError = await saveLead(a, brief)
  const emailed = key ? await sendBrief(key, a, brief, saveError) : false
  if (!emailed && saveError !== null) return NextResponse.json({ error: "Send failed" }, { status: 502 })
  const meta = readMatch(body)
  if (meta) after(() => sendLead(request, "start", meta, a.contactEmail))
  return NextResponse.json({ ok: true })
}
