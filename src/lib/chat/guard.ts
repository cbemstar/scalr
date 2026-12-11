/**
 * Cost and abuse limits for the site chat. Kept deliberately simple: the hard money cap is the
 * AI Gateway budget set in the Vercel dashboard; these limits stop one visitor running it up.
 */
import { z } from "zod"

export const LIMITS = {
  /** Characters per visitor message. */
  messageChars: 500,
  /** Visitor messages per conversation. */
  turnsPerChat: 10,
  /** Earlier messages sent to the model (the rest are dropped). */
  historyMessages: 12,
  /** Visitor messages per IP: short burst window and daily. */
  perIpBurst: { max: 8, windowMs: 2 * 60 * 1000 },
  perIpDaily: { max: 40, windowMs: 24 * 60 * 60 * 1000 },
  /** Longest reply, in tokens (about 200 words). */
  maxOutputTokens: 350,
} as const

export const chatRequestSchema = z.object({
  chatId: z.uuid(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      })
    )
    .min(1)
    // Room for one message past the limit, so the visitor gets the friendly wrap-up reply.
    .max(LIMITS.turnsPerChat * 2 + 2),
  page: z.string().max(200).optional(),
})

export type ChatMessage = z.infer<typeof chatRequestSchema>["messages"][number]

/* ─── Per-IP rate limit (in memory, per server instance) ───────────────────── */

const hits = new Map<string, number[]>()

/** Records one message for this IP and says whether it's allowed. */
export function allowIp(ip: string, now = Date.now()): boolean {
  const day = LIMITS.perIpDaily.windowMs
  const list = (hits.get(ip) ?? []).filter((t) => now - t < day)
  const burst = list.filter((t) => now - t < LIMITS.perIpBurst.windowMs).length
  if (burst >= LIMITS.perIpBurst.max || list.length >= LIMITS.perIpDaily.max) {
    hits.set(ip, list)
    return false
  }
  list.push(now)
  hits.set(ip, list)
  // Keep the map from growing without bound on a long-lived instance.
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < day)) hits.delete(k)
  }
  return true
}

/* ─── Contact details ──────────────────────────────────────────────────────── */

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
/** NZ-style or international phone numbers: 8+ digits, allowing spaces, dashes and brackets. */
const PHONE = /(?:\+?\d[\d\s().-]{7,}\d)/

export function findContact(text: string): { email?: string; phone?: string } | null {
  const email = text.match(EMAIL)?.[0]
  const phoneRaw = text.match(PHONE)?.[0]
  const phone = phoneRaw && phoneRaw.replace(/\D/g, "").length >= 8 ? phoneRaw.trim() : undefined
  return email || phone ? { email, phone } : null
}
