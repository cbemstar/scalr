/**
 * Site chat assistant. Answers only from the site's own content (src/lib/chat), streams plain
 * text, and saves every conversation privately to Vercel Blob as chats/<date>/<chatId>.json.
 * When a visitor leaves an email or phone number, Karan gets the transcript by email (Resend).
 *
 * Model calls go through Vercel AI Gateway. On Vercel the AI SDK authenticates with the
 * deployment's OIDC token, so no API key is stored. Set CHAT_DISABLED=1 to switch it off.
 */
import { after, NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { streamText } from "ai"

import { v4Contact } from "@/content/v4/site"
import { allowIp, chatRequestSchema, findContact, LIMITS, type ChatMessage } from "@/lib/chat/guard"
import { buildInstructions, LIMIT_REPLY } from "@/lib/chat/prompt"

export const maxDuration = 30

const MODEL = process.env.CHAT_MODEL || "anthropic/claude-haiku-5.5"

const textResponse = (text: string, status = 200) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } })

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

async function saveChat(chatId: string, page: string | undefined, messages: ChatMessage[]) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return
  const now = new Date().toISOString()
  const contact = messages
    .filter((m) => m.role === "user")
    .map((m) => findContact(m.content))
    .find(Boolean)
  try {
    await put(
      `chats/${now.slice(0, 10)}/${chatId}.json`,
      JSON.stringify({ chatId, updatedAt: now, page, contact: contact ?? null, messages }, null, 2),
      { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" }
    )
  } catch (err) {
    console.error("Chat save error", err)
  }
}

async function emailLead(chatId: string, page: string | undefined, messages: ChatMessage[]) {
  const key = process.env.RESEND_API_KEY
  if (!key) return
  const contact = findContact(messages.filter((m) => m.role === "user").at(-1)?.content ?? "")
  const from = process.env.CONTACT_FROM_EMAIL || "Scalr website <website@mail.colouringnest.com>"
  const to = process.env.CONTACT_TO_EMAIL || v4Contact.email
  const lines = messages.map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`)
  const subject = `Website chat lead: ${contact?.email ?? contact?.phone ?? "contact details left"}`
  const footer = `Chat ${chatId}${page ? ` · started on ${page}` : ""}. Saved in Vercel Blob under chats/.`
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        ...(contact?.email && { reply_to: contact.email }),
        subject,
        text: `${lines.join("\n\n")}\n\n— ${footer}`,
        html: `<div style="font:14px/1.55 -apple-system,Segoe UI,sans-serif;color:#111;max-width:640px">${messages
          .map(
            (m) =>
              `<p style="margin:10px 0"><strong>${m.role === "user" ? "Visitor" : "Assistant"}:</strong> ${esc(m.content)}</p>`
          )
          .join("")}<p style="font-size:12px;color:#888;margin-top:20px">${esc(footer)}</p></div>`,
      }),
    })
    if (!res.ok) console.error("Resend send failed", res.status, await res.text().catch(() => ""))
  } catch (err) {
    console.error("Resend send error", err)
  }
}

export async function POST(request: Request) {
  if (process.env.CHAT_DISABLED === "1") return textResponse("Chat is switched off.", 503)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  const parsed = chatRequestSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 422 })
  const { chatId, page, messages } = parsed.data

  const last = messages.at(-1)!
  if (last.role !== "user") return NextResponse.json({ error: "Last message must be the visitor's" }, { status: 422 })
  if (last.content.length > LIMITS.messageChars) {
    return textResponse(`Please keep messages under ${LIMITS.messageChars} characters.`, 413)
  }
  const turns = messages.filter((m) => m.role === "user").length
  if (turns > LIMITS.turnsPerChat) return textResponse(LIMIT_REPLY)

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown"
  if (!allowIp(ip)) {
    return textResponse("You're sending messages quickly. Please wait a minute and try again.", 429)
  }

  const hasNewContact = Boolean(findContact(last.content))

  const result = streamText({
    model: MODEL,
    instructions: buildInstructions(),
    messages: messages.slice(-LIMITS.historyMessages),
    maxOutputTokens: LIMITS.maxOutputTokens,
    temperature: 0.3,
    maxRetries: 1,
    abortSignal: request.signal,
  })

  after(async () => {
    let reply = ""
    try {
      reply = await result.text
    } catch (err) {
      console.error("Chat model error", err)
    }
    const full = reply ? [...messages, { role: "assistant" as const, content: reply }] : messages
    await saveChat(chatId, page, full)
    if (hasNewContact) await emailLead(chatId, page, full)
  })

  return result.toTextStreamResponse()
}
