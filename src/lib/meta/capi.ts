/**
 * The server half of Meta conversion tracking (Conversions API). Sends a second copy of each
 * enquiry and paid order straight from the server, so ad blockers and clients who pay on another
 * device don't lose it. Meta drops the duplicate because both copies carry the same event id.
 *
 * Off until META_CAPI_ACCESS_TOKEN is set in Vercel. Only ever called with details the browser
 * sent after the visitor said yes, and never throws.
 */
import { createHash } from "node:crypto"

import { z } from "zod"

import { eventName, META_PIXEL_ID, type LeadForm, type MetaMatch } from "./shared"

const API = "https://graph.facebook.com/v27.0"

const matchSchema = z.object({
  eventId: z.uuid(),
  url: z.url({ protocol: /^https?$/ }).max(500),
  fbp: z.string().regex(/^fb\.\d\.\d+\.[\w.-]+$/).max(200).optional().catch(undefined),
  fbc: z.string().regex(/^fb\.\d\.\d+\.[\w.-]+$/).max(1000).optional().catch(undefined),
})

/** The `meta` part of a form's request, or null when the visitor hasn't said yes (or it's malformed). */
export function readMatch(body: unknown): MetaMatch | null {
  const parsed = matchSchema.safeParse((body as { meta?: unknown } | null)?.meta)
  return parsed.success ? parsed.data : null
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex")

export type MetaEvent = {
  name: "Lead" | "Purchase"
  eventId: string
  /** When it happened. */
  at: Date
  url: string
  /** Hashed here, before it leaves the server. */
  email?: string
  userAgent?: string
  ip?: string
  fbp?: string
  fbc?: string
  custom: Record<string, string | number>
}

export function buildEvent(e: MetaEvent, live: boolean) {
  return {
    event_name: eventName(e.name, live),
    event_id: e.eventId,
    event_time: Math.floor(e.at.getTime() / 1000),
    action_source: "website",
    event_source_url: e.url,
    user_data: {
      ...(e.email && { em: [sha256(e.email.trim().toLowerCase())] }),
      ...(e.userAgent && { client_user_agent: e.userAgent }),
      ...(e.ip && { client_ip_address: e.ip }),
      ...(e.fbp && { fbp: e.fbp }),
      ...(e.fbc && { fbc: e.fbc }),
    },
    custom_data: e.custom,
  }
}

export async function sendMetaEvent(e: MetaEvent): Promise<boolean> {
  const token = process.env.META_CAPI_ACCESS_TOKEN
  if (!token) return false
  const live = process.env.VERCEL_ENV === "production"
  try {
    const res = await fetch(`${API}/${META_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        data: [buildEvent(e, live)],
        // Shows preview events in Events Manager's Test Events tab.
        ...(!live && process.env.META_TEST_EVENT_CODE && { test_event_code: process.env.META_TEST_EVENT_CODE }),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error("Meta event refused", e.name, res.status, (await res.text().catch(() => "")).slice(0, 500))
    return res.ok
  } catch (err) {
    console.error("Meta event error", e.name, err instanceof Error ? err.message : err)
    return false
  }
}

/** An accepted enquiry. Call it from `after()` so the visitor never waits for Meta. */
export const sendLead = (request: Request, form: LeadForm, match: MetaMatch, email?: string) =>
  sendMetaEvent({
    name: "Lead",
    ...match,
    at: new Date(),
    email,
    userAgent: request.headers.get("user-agent") ?? undefined,
    ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
    custom: { content_name: form },
  })
