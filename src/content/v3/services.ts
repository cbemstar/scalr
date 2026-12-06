/**
 * Services — shared by the home accordion and the (phase 2) AI consulting page.
 * Copy guardrails (see ai-research brief): no guaranteed hours, dollars or ROI; a person
 * reviews anything customer-facing; no partner/certification claims.
 */
import { v3Routes, type Link } from "./site"
import type { ImageAsset } from "./home"

export type Service = {
  id: string
  title: string
  summary: string
  tags: string[]
  /** Three small thumbnails shown beside the open accordion item. */
  thumbnails: ImageAsset[]
  /** Optional deeper link (e.g. the AI consulting page). */
  link?: Link
  /** Thumbnails are Luxina template images. */
  placeholder?: boolean
}

const thumb = (n: number, ext: "jpg" | "png", width: number, height: number): ImageAsset => ({
  src: `/v3/services-thumb-${n}.${ext}`,
  alt: "",
  width,
  height,
})

export const services: Service[] = [
  {
    id: "ai-consulting",
    title: "AI consulting & automation",
    summary:
      "We map where your team’s time goes, then put AI to work inside the tools you already use. An AI audit first, then automations in Zapier, Make or n8n, custom assistants (Claude projects with MCP connectors to your email, files and CRM), team training and ongoing support — with a person checking anything that matters.",
    tags: ["AI audit", "Automation", "Custom assistants", "Team training"],
    link: { label: "Learn about AI consulting", href: v3Routes.aiConsulting },
    // TODO: replace with real Scalr imagery (Luxina template thumbnails).
    placeholder: true,
    thumbnails: [thumb(1, "png", 1200, 673), thumb(2, "jpg", 1200, 673), thumb(3, "jpg", 1199, 767)],
  },
  {
    id: "webflow",
    title: "Webflow design & development",
    summary:
      "Fast, well-structured Webflow sites designed around how your customers decide — clear pages, quick load times and enquiry forms that land in the right inbox. Built so your team can update content without calling us, with SEO basics set up from day one.",
    tags: ["Webflow builds", "Redesigns", "CMS setup", "Technical SEO"],
    placeholder: true,
    thumbnails: [thumb(7, "jpg", 1200, 680), thumb(8, "jpg", 1200, 673), thumb(9, "jpg", 1200, 904)],
  },
  {
    id: "google-ads",
    title: "Google Ads management",
    summary:
      "Search campaigns built around the people already looking for what you do. We set up conversion tracking first, write ads and landing pages that match, then review spend and search terms every month and explain what changed in plain English.",
    tags: ["Search campaigns", "Conversion tracking", "Landing pages", "Monthly reviews"],
    placeholder: true,
    thumbnails: [thumb(4, "jpg", 1200, 834), thumb(5, "jpg", 1200, 904), thumb(6, "jpg", 1199, 762)],
  },
  {
    id: "email",
    title: "Email templates & marketing",
    summary:
      "Branded email templates that look right in every inbox, plus the flows that do the follow-up for you — welcome series, enquiry nurture and re-booking reminders in Klaviyo, Mailchimp or HubSpot.",
    tags: ["Email templates", "Automated flows", "Klaviyo", "List setup"],
    placeholder: true,
    thumbnails: [thumb(10, "jpg", 1200, 904), thumb(11, "jpg", 1200, 904), thumb(12, "jpg", 1200, 673)],
  },
]

/**
 * AI consulting offer structure — for the phase 2 AI consulting page.
 * Source: ai-research.md §3. Durations are typical ranges, not promises.
 */
export type AiOfferStep = {
  id: string
  title: string
  format: string
  what: string
  deliverables: string[]
  measures: string[]
}

export const aiConsultingOffer: AiOfferStep[] = [
  {
    id: "audit",
    title: "AI opportunity audit",
    format: "Workshop and report · fixed fee · about 1–2 weeks",
    what: "A 2–3 hour workshop with you and key staff, then a review of the tools you use — email, Xero, CRM, website, bookings. Each repetitive task is mapped with a rough time per week.",
    deliverables: [
      "Ranked opportunity map (impact × effort × risk)",
      "Three recommended quick wins with expected time-saving ranges",
      "Data and privacy check: what data goes where",
      "Tool shortlist with costs",
      "One-page AI-use policy draft",
    ],
    measures: ["Baseline hours per week per task, agreed before anything is built"],
  },
  {
    id: "build",
    title: "Automation build",
    format: "Project fee per workflow · about 1–4 weeks each",
    what: "We build one to three workflows from the audit — inbox triage, quote drafting, lead follow-up — in Zapier, Make or n8n, with testing, error handling and a human approval step.",
    deliverables: ["Working automations", "A short video or SOP for each", "A run log", "A rollback plan"],
    measures: ["Hours saved against the baseline", "Response time", "Error and rework rate"],
  },
  {
    id: "assistants",
    title: "Custom AI assistants",
    format: "Set up and connected to your tools",
    what: "Claude projects, custom GPTs or Copilot set up with your own documents — SOPs, price lists, tone guide — and connected through MCP connectors to Google Workspace, Microsoft 365, HubSpot and more, with least-privilege access.",
    deliverables: ["Configured assistants (e.g. Quote Writer, SOP Helper)", "Instruction files", "Access and permissions register"],
    measures: ["Weekly active users", "Time per task", "Staff satisfaction"],
  },
  {
    id: "training",
    title: "Team training",
    format: "Half-day or 2 × 90-minute sessions",
    what: "Hands-on training on your team’s real tasks: safe use, what not to paste in, and how to check outputs.",
    deliverables: ["Prompt playbook for your top 10–20 tasks", "AI-use policy", "Quick-reference card"],
    measures: ["Staff confidence before and after", "Adoption", "Fewer unapproved tools"],
  },
  {
    id: "support",
    title: "Ongoing support",
    format: "Monthly",
    what: "We monitor automations, fix breakages when apps change, review hours saved each month and add the next workflow.",
    deliverables: ["Monthly one-page report", "Quarterly roadmap refresh"],
    measures: ["Cumulative hours saved", "Uptime", "Tool cost against time saved"],
  },
]
