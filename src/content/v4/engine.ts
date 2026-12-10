/**
 * /v4/monthly-support — the flagship offer: “Monthly AI & marketing support”.
 * Strategy and reasoning: docs/growth/offer.md. (File and export names keep the old “engine”
 * prefix internally; nothing user-facing says “engine”.)
 *
 * Honesty rules for this page: no outcome guarantees (rankings, leads, revenue), no numeric
 * promises about time or turnaround, no lock-ins. Everything is remote. Scalr is deliberately
 * small, so the copy never over-commits. Prices are hidden while `price` is undefined.
 */
import { v4Contact, v4Routes, type NavLink } from "./site"
import { experienceLabel } from "./strengths"

export const engineRoute = v4Routes.monthlySupport

export const offerName = "Monthly AI & marketing support"
export const offerShortName = "Monthly support"

const auditCta: NavLink = { label: "Book a free intro call", href: v4Contact.bookingLink }

export const engineHero = {
  eyebrow: offerName,
  title: "AI and marketing help for small businesses, every month.",
  lead: "I set up AI tools that take repetitive admin off your plate, and look after your website, Google Ads and email — remotely, month to month.",
  cta: { label: "Start here — 4 minutes", href: v4Routes.start } satisfies NavLink,
  secondary: { label: "See what’s included", href: "#inside" } satisfies NavLink,
  reassurance: ["Free 30-minute video call", "You own every account", "Month to month, cancel any time"],
  /** Giant decorative word at the bottom of the hero. */
  word: "Support",
}

/** The connected-tools diagram (animated beams): the business's tools → Scalr → outcomes. */
export const engineDiagram = {
  title: "It works inside the tools you already use",
  lead: "No new software for your team to learn. I connect AI to what you already have, and a person checks anything a customer will see.",
  inputs: ["Gmail or Outlook", "Xero", "Your website", "Google Ads", "Google Business Profile", "Calendar"],
  core: "Scalr monthly support",
  coreLabel: "Monthly",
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
      title: "Too many suppliers",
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
  /** Which plan includes it. */
  tier: "core" | "full"
  image?: { src: string; alt: string; width: number; height: number }
}

/** Plan names, used by the tier tags and the plan cards. */
export const tierNames = { core: "Admin help", full: "Admin + marketing" } as const

export const engineModules: EngineModule[] = [
  {
    id: "assistants",
    name: "AI help with admin",
    monthly: "A set number of improvements each month, agreed with you.",
    details: [
      "Enquiry replies drafted in your voice",
      "Quotes from job notes, invoices into Xero",
      "Booking and payment reminders",
      "Review replies drafted for approval",
    ],
    tier: "core",
    image: { src: "/v4/visuals/ai-admin.png", alt: "Diagram: enquiry, quote and invoice tasks flow into AI, which prepares a draft for a person to approve", width: 2000, height: 1200 },
  },
  {
    id: "content",
    name: "Articles for Google and AI search",
    monthly: "Regular articles, at a pace that suits, reused as social posts.",
    details: [
      "Topics from real keyword data for your area",
      "Drafted with AI, edited by me, approved by you",
      "Shared to LinkedIn and Google Business Profile",
    ],
    tier: "full",
    image: { src: "/v4/visuals/articles.png", alt: "An article draft marked as edited by Karan, with keyword tags beside it", width: 1600, height: 1200 },
  },
  {
    id: "website",
    name: "Website care",
    monthly: "Your Webflow site looked after, with small improvements as we go.",
    details: ["Updates and backups handled", "Enquiry forms that land in the right inbox", "New site or rebuild quoted separately if needed"],
    tier: "full",
    image: { src: "/v4/visuals/websites.png", alt: "Wireframe of a small-business website on desktop and phone, with a book-a-call button", width: 2000, height: 1200 },
  },
  {
    id: "ads",
    name: "Google Ads",
    monthly: "A monthly review of spend and search terms, in plain English.",
    details: ["Conversion tracking set up first", "Search campaigns for people already looking", "Ad spend paid by you, directly to Google"],
    tier: "full",
    image: { src: "/v4/visuals/google-ads-wide.png", alt: "A search bar beside a bar chart of enquiries by month", width: 1600, height: 1200 },
  },
  {
    id: "email",
    name: "Email follow-ups",
    monthly: "Follow-up emails that send themselves, plus a newsletter when it’s useful.",
    details: ["Welcome and enquiry follow-up emails", "Branded templates that work in every inbox", "Klaviyo or Mailchimp set up and kept tidy"],
    tier: "full",
    image: { src: "/v4/visuals/email-wide.png", alt: "Timeline of three follow-up emails: welcome, day 3 and a review request after the job", width: 1600, height: 1200 },
  },
  {
    id: "report",
    name: "Report and catch-up",
    monthly: "A one-page report and a monthly video catch-up.",
    details: ["What changed this month", "Enquiries by source", "What to work on next — your call"],
    tier: "core",
    image: { src: "/v4/visuals/report.png", alt: "A one-page monthly report: enquiries, time saved, ad spend, a trend line and next month’s plan", width: 2000, height: 1200 },
  },
]

export const engineTimeline = {
  label: "How it starts",
  title: "Four simple steps.",
  steps: [
    { when: "First", title: "AI time audit", body: "A video call to map the repetitive tasks in your week and rank them. You get a short written plan and a one-page AI use policy." },
    { when: "Next", title: "First improvement", body: "The top task gets automated, with a person approving anything customer-facing. Tracking is set up so we can see what changes." },
    { when: "Then", title: "Marketing added", body: "If you’re on Admin + marketing, articles, email and ads start running on a monthly rhythm." },
    { when: "Ongoing", title: "Improve, report, decide", body: "Improvements each month, a one-page report and a video catch-up. You decide what’s next." },
  ],
}

export const engineTiers = {
  label: "Two plans",
  title: "Start with the admin. Add the marketing when you’re ready.",
  note: "Fixed monthly fee, with scope and price agreed with you up front. Month to month, cancel any time. Ad spend is separate and paid by you, directly to Google.",
  tiers: [
    {
      id: "core",
      name: tierNames.core,
      for: "For teams buried in admin",
      /** Leave undefined to hide prices. */
      price: undefined as string | undefined,
      includes: ["AI automations for your admin", "Upkeep when your tools change", "One-page report + monthly video catch-up", "AI use policy for your team"],
      cta: auditCta,
      featured: false,
    },
    {
      id: "full",
      name: tierNames.full,
      for: "For businesses that want marketing looked after too",
      price: undefined as string | undefined,
      includes: ["Everything in Admin help", "Regular articles + social posts", "Webflow website care", "Google Ads management", "Email follow-ups + newsletter"],
      cta: auditCta,
      featured: true,
    },
  ],
  audit: {
    name: "Not ready for monthly? Start with an AI time audit.",
    body: "A fixed-fee audit by video call, with a ranked list of what to automate that you can use with or without me. If you carry on with monthly support, the fee is credited.",
    cta: { label: "Ask about the audit", href: v4Routes.contact } satisfies NavLink,
  },
}

/** Calm, non-numeric commitments (replaces the old “guarantees”). */
export const engineGuarantees = {
  label: "What you can count on",
  title: "Simple, fair terms.",
  lead: "No one honest can promise rankings or revenue. These are the things I can.",
  items: [
    { title: "You own everything", body: "Every account, article, automation and login is in your name and documented." },
    { title: "Clear scope and price", body: "We agree what’s included and what it costs before any work starts." },
    { title: "Month to month", body: "No lock-in contract. Cancel any time and keep everything built for you." },
    { title: "Plain-English updates", body: "A short report each month that says what changed, without the jargon." },
    { title: "A person checks it", body: "Anything a customer will see is checked by a person before it goes out." },
  ],
}

export const engineCompare = {
  label: "Compared",
  title: "One point of contact instead of four suppliers.",
  columns: ["The usual way", "Monthly support"],
  rows: [
    { topic: "Who you deal with", usual: "A web person, an ads agency, a writer, maybe a VA", engine: "Karan, the person doing the work" },
    { topic: "Reporting", usual: "Several dashboards, if any", engine: "One page a month, in plain English" },
    { topic: "AI", usual: "Staff trying ChatGPT on their own", engine: "Set up inside your tools, with a policy and a person checking" },
    { topic: "Ownership", usual: "Accounts sometimes held by the supplier", engine: "Every account in your name" },
    { topic: "Commitment", usual: "Often long contracts", engine: "Month to month, cancel any time" },
  ],
}

export const engineProof = {
  label: "Proof",
  title: "I use the same setup for my own business.",
  body: "Scalr’s articles are researched from live keyword data and drafted with AI — then edited and approved by me before anything goes out. It’s the same kind of setup I put in for clients, with the same rule: a person checks it.",
  points: ["Article drafts written with AI, checked by me", "Keyword research from live NZ search data", `${experienceLabel} of Google Ads, websites, tracking and email behind it`],
  /** Compact link under the proof points to the home strengths section (/v4#strengths). */
  strengths: {
    link: { label: "See the strengths", href: v4Routes.strengths } satisfies NavLink,
  },
}

export const engineFit = {
  label: "Is it a fit?",
  for: {
    title: "A good fit if you…",
    items: ["Run a small, owner-led business", "Already get enquiries and want more of the right ones", "Do admin after hours and juggle suppliers", "Want AI used carefully, with a person checking"],
  },
  notFor: {
    title: "Not a fit if you…",
    items: ["Want guaranteed rankings or leads", "Want AI talking to customers with no human check", "Need a big team, in-person visits or a 24/7 agency"],
  },
}

export const engineFaq = {
  label: "Questions",
  title: "Before you book.",
  items: [
    {
      q: "Is my customer data safe?",
      a: "I use business plans of the AI tools with training on your data switched off, give each tool only the access it needs, and write a one-page AI use policy for your team, written with the NZ Privacy Act 2020 in mind.",
    },
    {
      q: "Will AI talk to my customers on its own?",
      a: "Not unless you decide it should. By default AI drafts and a person approves anything a customer will see.",
    },
    {
      q: "I already have a website or an ads agency.",
      a: "Start with Admin help and keep them. If you later want everything in one place, we can move it across carefully and you keep ownership throughout.",
    },
    {
      q: "Do you work in person?",
      a: "No — everything is remote, by video call, email and shared documents. That keeps things simple and means I can work with businesses anywhere in New Zealand and beyond.",
    },
    {
      q: "How much of my time does it take?",
      a: "The audit call, then a monthly video catch-up and quick approvals as things come up. The point is to give you time back, not take more.",
    },
    {
      q: "What tools do you use?",
      a: "Mostly what you already have — Gmail or Outlook, Xero, your calendar and website — plus Claude, ChatGPT and Zapier or Make to connect them. Webflow for sites, Klaviyo or Mailchimp for email.",
    },
    {
      q: "What if it isn’t working for us?",
      a: "It’s month to month, so you can stop any time — and you keep everything that’s been built.",
    },
  ],
}

export const engineCapacity =
  "Scalr is deliberately small. I take on a handful of clients and work remotely, so every project gets proper attention. If there’s a wait, you’ll know on the call."

export const engineFinalCta = {
  title: "Find out what you could hand over.",
  body: "A free 30-minute video call. We look at where your week goes and you leave with two or three ideas — whether or not we work together.",
  cta: auditCta,
}
