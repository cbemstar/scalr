/**
 * Logos of well-known tools shown on each homepage service card (Services section).
 * Keyed by service id so the card copy in home.ts stays untouched.
 *
 * Files in /public/v4/logos are unmodified brand artwork in each brand's own colours:
 * wordmarks and Google product marks from SVG Logos (CC0), Webflow and Make marks from
 * Simple Icons (CC0), AI tool marks from Lobe Icons (MIT). Shown as tools Scalr works
 * with — never as a partnership, endorsement or certification.
 *
 * `wordmark: true` means the artwork already spells the name; any other logo is a
 * symbol, so the card prints the tool's name beside it.
 */
export type ServiceLogo = {
  name: string
  src: string
  width: number
  height: number
  wordmark?: boolean
}

export const serviceLogosLabel = "Tools I use"

export const logo = {
  claude: { name: "Claude", src: "/v4/logos/claude.svg", width: 24, height: 24 },
  claudeCode: { name: "Claude Code", src: "/v4/logos/claude-code.svg", width: 24, height: 24 },
  chatgpt: { name: "ChatGPT", src: "/v4/logos/openai.svg", width: 24, height: 24 },
  codex: { name: "Codex", src: "/v4/logos/codex.svg", width: 24, height: 24 },
  gemini: { name: "Gemini", src: "/v4/logos/gemini.svg", width: 24, height: 24 },
  cursor: { name: "Cursor", src: "/v4/logos/cursor.svg", width: 24, height: 24 },
  zapier: { name: "Zapier", src: "/v4/logos/zapier.svg", width: 512, height: 139, wordmark: true },
  make: { name: "Make", src: "/v4/logos/make.svg", width: 24, height: 24 },
  webflow: { name: "Webflow", src: "/v4/logos/webflow.svg", width: 24, height: 24 },
  mcp: { name: "Webflow MCP", src: "/v4/logos/mcp.svg", width: 24, height: 24 },
  figma: { name: "Figma", src: "/v4/logos/figma.svg", width: 256, height: 384 },
  searchConsole: { name: "Search Console", src: "/v4/logos/google-search-console.svg", width: 256, height: 228 },
  googleAds: { name: "Google Ads", src: "/v4/logos/google-ads.svg", width: 256, height: 230 },
  tagManager: { name: "Tag Manager", src: "/v4/logos/google-tag-manager.svg", width: 256, height: 256 },
  analytics: { name: "Google Analytics", src: "/v4/logos/google-analytics.svg", width: 256, height: 284 },
  mailchimp: { name: "Mailchimp", src: "/v4/logos/mailchimp.svg", width: 512, height: 137, wordmark: true },
  resend: { name: "Resend", src: "/v4/logos/resend.svg", width: 512, height: 109, wordmark: true },
} satisfies Record<string, ServiceLogo>

export const serviceLogos: Record<string, ServiceLogo[]> = {
  "ai-consulting": [
    logo.claude,
    logo.claudeCode,
    logo.chatgpt,
    logo.codex,
    logo.gemini,
    logo.cursor,
    logo.zapier,
    logo.make,
  ],
  webflow: [logo.webflow, logo.mcp, logo.figma, logo.searchConsole],
  "google-ads": [logo.googleAds, logo.tagManager, logo.analytics, logo.searchConsole],
  email: [logo.mailchimp, logo.resend],
}
