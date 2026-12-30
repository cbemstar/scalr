/**
 * Sends a lead-funnel event to Google Analytics (GA4) and pushes the same event to the dataLayer
 * so Google Tag Manager can use it as a trigger (for example a Google Ads conversion tag). Both
 * load only after a yes to cookies (site-analytics.ts); without one, the call does nothing.
 *
 * Events in use:
 * - generate_lead  { form: "contact" | "start" | "renders" | "chat", pack?, files? }  an enquiry reached
 *                  Karan: a form was sent, or a chat message left an email or phone number
 * - book_call_click { page, area }               a link to the call booking page was pressed
 * - phone_click    { page, area }                a phone number was pressed
 * - render_files_added { count }                  first files dropped on the /renders upload this visit
 * - render_brief_used  { views, files }          a brief built on /renders/what-to-send was taken to the form
 * - chat_started   { page }                       first message in a chat this visit
 */
import { cookieChoice } from "./cookie-choice"

type Params = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export function track(event: string, params: Params = {}): void {
  // Someone who said yes and then changed their mind still has the queue on the page.
  if (typeof window === "undefined" || cookieChoice() !== "granted") return
  try {
    window.gtag?.("event", event, params)
    // Prefixed name so a GTM trigger on it never sends a second copy to GA4.
    window.dataLayer?.push({ event: `scalr_${event}`, ...params })
  } catch {
    // never let analytics break the page
  }
}
