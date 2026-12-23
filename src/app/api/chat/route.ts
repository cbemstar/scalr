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
import { generateText, streamText } from "ai"

import { v4Contact } from "@/content/v4/site"
import { findContact } from "@/lib/chat/contact"
import { allowIp, chatRequestSchema, LIMITS, type ChatMessage } from "@/lib/chat/guard"
import { buildInstructions, LIMIT_REPLY } from "@/lib/chat/prompt"
import { readMatch, sendLead } from "@/lib/meta/capi"

export const maxDuration = 30

/**
 * Models to try, best first. AI Gateway's free tier only allows some models and doesn't publish
 * the list in its API, so the route falls through to the next one when a model is refused and
 * remembers the first that works. CHAT_MODEL (e.g. after buying credits) goes to the front.
 */
const MODELS = [
  ...(process.env.CHAT_MODEL ? [process.env.CHAT_MODEL] : []),
  "google/gemini-3.5-flash-lite",
  "google/gemini-3.1-flash-lite",
  "openai/gpt-5.4-mini",
  "deepseek/deepseek-v4.1-flash",
  "google/gemini-2.5-flash-lite",
  "anthropic/claude-haiku-4.5",
  "anthropic/claude-haiku-5.5",
]
let workingModel: string | null = null
const modelOrder = () => (workingModel ? [workingModel, ...MODELS.filter((m) => m !== workingModel)] : MODELS)

/** A refusal that another model might not get (free tier, access, unknown model). */
const isModelRefusal = (msg: string) => /free tier|do not have access|not available|not found|403|404/i.test(msg)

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
  const from = process.env.CONTACT_FROM_EMAIL || "Scalr website <website@mail.scalr.co.nz>"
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

  const contact = findContact(last.content)
  const hasNewContact = Boolean(contact)
  const meta = readMatch(body)

  const isProduction = process.env.VERCEL_ENV === "production"
  const instructions = buildInstructions()
  const history = messages.slice(-LIMITS.historyMessages)

  // Stream the reply ourselves so a refused model falls through to the next one, and a real
  // failure turns into a helpful message (outside production, with the reason) instead of an
  // empty response.
  let reply = ""
  let failure: string | null = null
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const model of modelOrder()) {
        let streamError: string | null = null
        failure = null
        const result = streamText({
          model,
          instructions,
          messages: history,
          maxOutputTokens: LIMITS.maxOutputTokens,
          temperature: 0.3,
          maxRetries: 1,
          abortSignal: request.signal,
          onError: ({ error }) => {
            streamError = describeError(error)
          },
        })
        try {
          for await (const delta of result.textStream) {
            reply += delta
            controller.enqueue(encoder.encode(delta))
          }
          if (!reply) failure = streamError ?? "The model returned no text."
        } catch (err) {
          failure = streamError ?? describeError(err)
        }
        if (!failure) {
          workingModel = model
          break
        }
        console.error(`[chat] ${model} failed:`, failure)
        if (reply || !isModelRefusal(failure)) break
      }
      if (failure) {
        console.error("[chat] reply failed:", failure, "| auth:", authSummary(request))
        if (!reply) {
          const fallback = `Sorry, I can't answer right now. You can reach Karan directly at ${v4Contact.email} or book a call at ${v4Contact.bookingLink}.`
          controller.enqueue(encoder.encode(isProduction ? fallback : `${fallback}\n\n[preview debug] ${failure}`))
        }
      }
      controller.close()
    },
  })

  after(async () => {
    const full = reply ? [...messages, { role: "assistant" as const, content: reply }] : messages
    await saveChat(chatId, page, full)
    if (hasNewContact) await emailLead(chatId, page, full)
    if (contact && meta) await sendLead(request, "chat", meta, contact.email)
  })

  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } })
}

function describeError(err: unknown): string {
  if (err instanceof Error) {
    const cause = (err as { cause?: unknown }).cause
    const status = (err as { statusCode?: number }).statusCode
    return `${err.name}: ${err.message}${status ? ` (status ${status})` : ""}${
      cause instanceof Error ? ` | cause: ${cause.message}` : ""
    }`.slice(0, 600)
  }
  return String(err).slice(0, 600)
}

/** Which credentials this deployment can see (never their values). */
function authSummary(request: Request) {
  return {
    apiKeyEnv: Boolean(process.env.AI_GATEWAY_API_KEY),
    oidcHeader: Boolean(request.headers.get("x-vercel-oidc-token")),
    oidcEnv: Boolean(process.env.VERCEL_OIDC_TOKEN),
    blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    resend: Boolean(process.env.RESEND_API_KEY),
    env: process.env.VERCEL_ENV ?? "local",
  }
}

/**
 * Preview-only health check: GET /api/chat shows which credentials the deployment sees and
 * tries one tiny call on every candidate model, with the real error for each. Off in production.
 */
export async function GET(request: Request) {
  if (process.env.VERCEL_ENV === "production") return NextResponse.json({ error: "Not found" }, { status: 404 })
  const auth = authSummary(request)
  const models = await Promise.all(
    MODELS.map(async (model) => {
      try {
        const { text } = await generateText({
          model,
          prompt: "Reply with the single word: ok",
          maxOutputTokens: 16,
          maxRetries: 0,
        })
        return { model, ok: true, reply: text.slice(0, 40) }
      } catch (err) {
        return { model, ok: false, error: describeError(err).slice(0, 200) }
      }
    })
  )
  const first = models.find((m) => m.ok)?.model ?? null
  return NextResponse.json({ ok: Boolean(first), willUse: first, auth, models })
}
