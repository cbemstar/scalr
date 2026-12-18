/**
 * Logos of well-known tools shown on each homepage service card (Services section).
 * Keyed by service id so the card copy in home.ts stays untouched.
 *
 * Files in /public/v4/logos are unmodified brand artwork in each brand's own colours:
 * Mailchimp, Zapier and Google Ads from SVG Logos (CC0), Webflow and Make marks from
 * Simple Icons (CC0), in their official colours. Shown as tools Scalr works with —
 * never as a partnership, endorsement or certification.
 */
export type ServiceLogo = {
  name: string
  src: string
  width: number
  height: number
}

export const serviceLogosLabel = "Tools I use"

export const serviceLogos: Record<string, ServiceLogo[]> = {
  "ai-consulting": [
    { name: "Zapier", src: "/v4/logos/zapier.svg", width: 512, height: 139 },
    { name: "Make", src: "/v4/logos/make.svg", width: 24, height: 24 },
  ],
  webflow: [{ name: "Webflow", src: "/v4/logos/webflow.svg", width: 24, height: 24 }],
  "google-ads": [{ name: "Google Ads", src: "/v4/logos/google-ads.svg", width: 256, height: 230 }],
  email: [{ name: "Mailchimp", src: "/v4/logos/mailchimp.svg", width: 512, height: 137 }],
}
