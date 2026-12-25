/**
 * Sends a lead-funnel event to Google Analytics (GA4) and pushes the same event to the dataLayer
 * so Google Tag Manager can use it as a trigger (for example a Google Ads conversion tag). Both
 * load only after a yes to cookies (site-analytics.ts); without one, the call does nothing.
 *
 * Events in use:
 * - generate_lead  { form: "contact" | "start" | "renders", pack?, files? }  a form was sent successfully
 * - render_files_added { count }                  first files dropped on the /renders upload this visit
 * - render_brief_used  { views, files }          a brief built on /renders/what-to-send was taken to the form
 * - chat_started   { page }                       first message in a chat this visit
 */
type Params = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export function track(event: string, params: Params = {}): void {
  if (typeof window === "undefined") return
  try {
    window.gtag?.("event", event, params)
    // Prefixed name so a GTM trigger on it never sends a second copy to GA4.
    window.dataLayer?.push({ event: `scalr_${event}`, ...params })
  } catch {
    // never let analytics break the page
  }
}
