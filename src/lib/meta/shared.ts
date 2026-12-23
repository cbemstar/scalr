/**
 * Meta conversion tracking: what the browser (pixel.ts) and the server (capi.ts) must agree on.
 * How it all fits together: docs/growth/meta-tracking.md
 */

/** "Scalr website" in Meta Events Manager. Public: it's visible in any page that loads the pixel. */
export const META_PIXEL_ID = "1407897094642707"

/** Where an enquiry was sent from. Goes to Meta as content_name; custom conversions match on it. */
export type LeadForm = "renders" | "contact" | "start" | "chat"

/** What the browser hands the server so Meta can tell both copies of one event are the same event. */
export type MetaMatch = {
  eventId: string
  /** Page address without its query string. */
  url: string
  /** Meta's own cookies: the browser id, and the ad click id when the visitor came from an ad. */
  fbp?: string
  fbc?: string
}

/**
 * Previews and local runs use the same pixel, so their events get other names ("TestLead").
 * They show up in Events Manager to check, and can never count as a real enquiry or order.
 */
export const eventName = (name: string, live: boolean) => (live ? name : `Test${name}`)

/**
 * Pages that belong to one client or to Karan. The pixel never loads here, no page view is sent,
 * and the notice doesn't show. Add any new private page to this list.
 */
const PRIVATE_PATHS = ["/renders/preview", "/renders/studio", "/clients", "/admin", "/api"]

export const isPrivatePath = (path: string) => PRIVATE_PATHS.some((p) => path === p || path.startsWith(`${p}/`))
