/**
 * /v4/engine — the flagship offer: "Scalr Engine".
 * Strategy and reasoning: docs/growth/offer.md.
 *
 * Honesty rules for this page: no outcome guarantees (rankings, leads, revenue); guarantees
 * only cover things Scalr controls. Prices are optional and hidden while `price` is undefined.
 * ⚠️ Karan to confirm the guarantee numbers (5 hours, 14 days) and the capacity line before launch.
 */
import { v4Routes, type NavLink } from "./site"

export const engineRoute = v4Routes.engine

const auditCta: NavLink = { label: "Book a free time audit", href: v4Routes.contact }

export const engineHero = {
  eyebrow: "Scalr Engine",
  title: "Your marketing and admin, running in the background.",
  lead: "One founder-led system that drafts your replies, writes your content, runs your ads and email, and keeps your website improving — set up in about 30 days, then looked after every month by one person in Christchurch.",
  cta: auditCta,
  secondary: { label: "See what’s inside", href: "#inside" } satisfies NavLink,
  reassurance: ["Free 30-minute call", "You own every account", "No lock-in after 3 months"],
}

/** The connected-tools diagram (animated beams): the business's tools → the Engine → outcomes. */
export const engineDiagram = {
  title: "It runs inside the tools you already use",
  lead: "No new software for your team to learn. The Engine connects to what you have and works in the background; a person checks anything a customer will see.",
  inputs: ["Gmail or Outlook", "Xero", "Your website", "Google Ads", "Google Business Profile", "Calendar"],
  core: "Scalr Engine",
  outputs: ["Replies drafted", "Quotes & invoices prepared", "Articles published", "Ads reviewed", "Follow-up emails sent", "Monthly report"],
}

export const enginePain = {
  label: "Sound familiar?",
  title: "You’re paying for growth with your evenings.",
  items: [
    {
      title: "Admin after hours",
      body: "Quotes, invoices, enquiry replies and reminders get done at 9pm, because the day is for the actual work.",
    },
    {
      title: "Three suppliers, no system",
      body: "A web person, an ads agency and a newsletter that never quite goes out — each with its own invoice and its own dashboard.",
    },
    {
      title: "AI you haven’t got to yet",
      body: "You know it could help. You don’t have a spare week to work out which tool, which task, and whether it’s safe with customer data.",
    },
  ],
}

export type EngineModule = {
  id: string
  name: string
  /** What happens every month — one plain sentence. */
  monthly: string
  details: string[]
  /** Which tier includes it. */
  tier: "core" | "full"
  image?: { src: string; alt: string; width: number; height: number }
}

export const engineModules: EngineModule[] = [
  {
    id: "assistants",
    name: "Admin assistants",
    monthly: "One new or improved automation every month.",
    details: [
      "Enquiry replies drafted in your voice",
      "Quotes from job notes, invoices into Xero",
      "Booking and payment reminders",
      "Review replies drafted for approval",
    ],
    tier: "core",
    image: { src: "/v3/brand/phone-automation.jpg", alt: "Phone mockup of an automation flow drafting an enquiry reply", width: 900, height: 1200 },
  },
  {
    id: "content",
    name: "Content that compounds",
    monthly: "Two articles a month for Google and AI search, reused as social posts.",
    details: [
      "Topics from real keyword data for your area",
      "Drafted with AI, edited by Karan, approved by you",
      "Shared to LinkedIn and Google Business Profile",
    ],
    tier: "full",
    image: { src: "/v3/brand/article-ai-week.jpg", alt: "Article cover mockup for a small-business guide", width: 1800, height: 1200 },
  },
  {
    id: "website",
    name: "A website that keeps improving",
    monthly: "Your Webflow site looked after, plus one conversion fix a month.",
    details: ["Hosting, updates and backups handled", "Enquiry forms that land in the right inbox", "New site or rebuild quoted separately if needed"],
    tier: "full",
    image: { src: "/v3/brand/laptop-webflow-site.jpg", alt: "Laptop mockup of a small-business Webflow site", width: 2000, height: 1200 },
  },
  {
    id: "ads",
    name: "Google Ads, managed",
    monthly: "A monthly review of spend and search terms, in plain English.",
    details: ["Conversion tracking set up first", "Search campaigns for people already looking", "Ad spend paid by you, directly to Google"],
    tier: "full",
    image: { src: "/v3/brand/phone-google-ads.jpg", alt: "Phone mockup of a Google Ads campaign summary", width: 900, height: 1200 },
  },
  {
    id: "email",
    name: "Email that follows up",
    monthly: "Follow-up flows running, plus a monthly newsletter from that month’s article.",
    details: ["Welcome and enquiry follow-up flows", "Branded templates that work in every inbox", "Klaviyo or Mailchimp set up and kept tidy"],
    tier: "full",
    image: { src: "/v3/brand/phone-email.jpg", alt: "Phone mockup of a branded follow-up email", width: 900, height: 1200 },
  },
  {
    id: "report",
    name: "Report and session",
    monthly: "A one-page report and a 60-minute session, in person in Christchurch or by video.",
    details: ["Hours saved against your baseline", "Enquiries by source", "What we build next — your call"],
    tier: "core",
    image: { src: "/v3/brand/laptop-ai-audit.jpg", alt: "Laptop mockup of a one-page monthly report", width: 2000, height: 1200 },
  },
]

export const engineTimeline = {
  label: "How it starts",
  title: "Switched on in about 30 days.",
  steps: [
    { when: "Week 1", title: "Time audit", body: "A half-day workshop on-site or by video. Every repetitive task mapped, timed and ranked. You get an hours baseline and a one-page AI use policy." },
    { when: "Weeks 2–3", title: "First win", body: "The top-ranked automation goes live, with a person approving anything customer-facing. Tracking is fixed so we can measure what changes." },
    { when: "Week 4", title: "Engine on", body: "Content, email and ads (if you’re on Full) start running on a monthly rhythm." },
    { when: "Every month", title: "Build, report, decide", body: "One new automation, a one-page report and a session. You decide what’s next." },
  ],
}

export const engineTiers = {
  label: "Two ways in",
  title: "Start with the admin. Add the marketing when you’re ready.",
  note: "Fixed monthly fee, quoted upfront after the audit. Minimum 3 months, then month to month. Ad spend is separate and paid by you, directly to Google.",
  tiers: [
    {
      id: "core",
      name: "Engine Core",
      for: "For teams buried in admin",
      /** Leave undefined to hide prices. */
      price: undefined as string | undefined,
      includes: ["Admin assistants — one new automation a month", "Upkeep when your tools change", "One-page report + monthly session", "AI use policy for your team"],
      cta: auditCta,
      featured: false,
    },
    {
      id: "full",
      name: "Engine Full",
      for: "For businesses that want growth running too",
      price: undefined as string | undefined,
      includes: ["Everything in Core", "Two articles a month + social reuse", "Webflow site care + monthly conversion fix", "Google Ads management", "Email flows + monthly newsletter"],
      cta: auditCta,
      featured: true,
    },
  ],
  audit: {
    name: "Not ready for monthly? Start with the AI Time Audit.",
    body: "A fixed-fee half-day audit with a ranked opportunity map you can use with or without us. The fee is credited to the Engine if you start within 30 days.",
    cta: { label: "Ask about the audit", href: v4Routes.contact } satisfies NavLink,
  },
}

export const engineGuarantees = {
  label: "The fine print, in big print",
  title: "Promises about the things we control.",
  lead: "Nobody honest can guarantee rankings or revenue. These we can keep.",
  items: [
    { title: "Time-found guarantee", body: "If the audit doesn’t find at least 5 hours a week your team could get back, you don’t pay for the audit." },
    { title: "First win in 14 days", body: "Your first automation is live within 14 days of the audit — or your first month’s fee is waived." },
    { title: "You own everything", body: "Every account, article, automation and login is yours and documented. Leave any time after 3 months and take it all with you." },
    { title: "One person, no handoffs", body: "The person on the call is the person doing the work. No account managers, no juniors." },
  ],
}

export const engineCompare = {
  label: "Compared",
  title: "One system instead of four suppliers.",
  columns: ["The usual way", "Scalr Engine"],
  rows: [
    { topic: "Who you deal with", usual: "A web person, an ads agency, a writer, maybe a VA", engine: "One person, start to finish" },
    { topic: "Reporting", usual: "Several dashboards, if any", engine: "One page a month, in plain English" },
    { topic: "AI", usual: "Staff trying ChatGPT on their own", engine: "Set up inside your tools, with a policy and a person checking" },
    { topic: "Ownership", usual: "Accounts sometimes held by the supplier", engine: "Every account in your name" },
    { topic: "Commitment", usual: "Often long contracts", engine: "3 months, then month to month" },
  ],
}

export const engineProof = {
  label: "Proof",
  title: "Scalr runs on the same engine.",
  body: "This site’s articles are researched from live keyword data and drafted every week by a scheduled AI agent — then edited and approved by Karan before anything goes out. It’s the same set-up the Engine installs for you, with the same rule: a person checks it.",
  points: ["Weekly article drafts from an AI pipeline", "Keyword research from live NZ search data", "6+ years of Google Ads, web and email behind the checks"],
}

export const engineFit = {
  label: "Is it a fit?",
  for: {
    title: "A good fit if you…",
    items: ["Run an owner-led NZ business with roughly 3–50 people", "Already get enquiries and want more of the right ones", "Do admin after hours and juggle suppliers", "Want AI used carefully, with a person checking"],
  },
  notFor: {
    title: "Not a fit if you…",
    items: ["Want guaranteed rankings or leads", "Want AI talking to customers with no human check", "Need a big in-house team or a 24/7 agency"],
  },
}

export const engineFaq = {
  label: "Questions",
  title: "Before you book.",
  items: [
    {
      q: "Is my customer data safe?",
      a: "We use business plans of the AI tools with training on your data switched off, give each tool only the access it needs, and write a one-page AI use policy for your team, written with the NZ Privacy Act 2020 in mind.",
    },
    {
      q: "Will AI talk to my customers on its own?",
      a: "Not unless you decide it should. By default the Engine drafts and a person approves anything a customer will see.",
    },
    {
      q: "I already have a website or an ads agency.",
      a: "Start on Engine Core for the admin side and keep them. If you later want everything in one place, we’ll move it across carefully and you keep ownership throughout.",
    },
    {
      q: "How much of my time does it take?",
      a: "The audit half-day, then the monthly session and quick approvals as things come up. The point is to give you time back, not take more.",
    },
    {
      q: "What tools do you use?",
      a: "Mostly what you already have — Gmail or Outlook, Xero, your calendar and website — plus Claude, ChatGPT and Zapier, Make or n8n to connect them. Webflow for sites, Klaviyo or Mailchimp for email.",
    },
    {
      q: "What if it isn’t working for us?",
      a: "The guarantees cover the start. After the first 3 months it’s month to month, and you keep everything we’ve built.",
    },
  ],
}

export const engineCapacity =
  "I take on a small number of Engine clients at a time so every one gets proper attention. If there’s a wait, you’ll know on the call."

export const engineFinalCta = {
  title: "Find out how many hours a week you could get back.",
  body: "A free 30-minute call. We look at where your week goes and you leave with two or three ideas — whether or not we work together.",
  cta: auditCta,
}
