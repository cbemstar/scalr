/**
 * /v4/about copy (STORCK About). Every fact comes from the live site (scalr.co.nz) or Karan's
 * public LinkedIn recommendations: no team members, awards, client counts or invented dates.
 * Where a date isn't known it is left out rather than guessed.
 */
import { v4Contact, v4Routes, type ImageAsset, type NavLink } from "./site"

export const aboutPage = {
  meta: {
    title: "About Scalr — founder-led AI and marketing help, working remotely",
    description:
      "Scalr is Karan: a Christchurch-based marketer who builds. 7+ years in digital marketing, now helping small businesses put AI to work — remotely, NZ-wide and beyond.",
  },
  intro: {
    label: "Meet the founder",
    title: "Founder-led by design. Practical about AI. Built to give small businesses time back.",
    lead: "Not a web designer who knows some marketing — a marketer who builds. You deal with me directly, there’s a goal on every screen, and a person checks anything that matters."
  },
  founder: {
    name: "Karan",
    hand: "Founder of Scalr",
    image: {
      src: "/images/about/karan-profile.png",
      alt: "Karan, founder of Scalr",
      width: 460,
      height: 460,
    } satisfies ImageAsset,
  },
  /** Sticky notes (STORCK 320+ / 3X / 95%) — facts from the live About section. */
  notes: [
    { icon: "flag", value: "7+", label: "years in digital marketing" },
    { icon: "target", value: "Remote", label: "based in Christchurch" },
    {
      icon: "key",
      value: "2023",
      label: "NZBN-registered sole trader",
      link: { label: "Verify on NZBN", href: v4Contact.nzbnUrl, external: true } satisfies NavLink,
    },
  ] as const,
} as const

/* ─── “Team” grid → founder card + fact cards ──────────────── */

export type FactCard = {
  value: string
  title: string
  body: string
  link?: NavLink
}

export const people = {
  srTitle: "Who you work with",
  join: {
    title: "Small on purpose",
    body: "Scalr is deliberately small. I take on a handful of clients and work remotely, so every project gets proper attention — and you talk to the person doing the work, not an account manager.",
    cta: { label: "Let’s talk", href: v4Routes.contact } satisfies NavLink,
  },
  founder: {
    name: "Karan",
    role: "Founder · AI consulting, Webflow, Google Ads, email",
  },
  facts: [
    {
      value: "7+",
      title: "Years in digital marketing",
      body: "Campaigns, funnels and website delivery — not just templates.",
    },
    {
      value: "NZ",
      title: "Based in Christchurch",
      body: "Working remotely, by video call — NZ-wide and beyond.",
    },
    {
      value: "NZBN",
      title: "Registered since 2023",
      body: "Sole trader, trading as Scalr · Logicstar.",
      link: { label: "Verify on NZBN", href: v4Contact.nzbnUrl, external: true },
    },
    {
      value: "5",
      title: "LinkedIn recommendations",
      body: "From a manager, colleagues and a client.",
      link: { label: "Read on LinkedIn", href: v4Contact.linkedin, external: true },
    },
  ] satisfies FactCard[],
} as const

/* ─── “Awards” → Background ─────────────────────────────────── */

export type BackgroundRow = {
  when: string
  where: string
  tag: string
  role: string
}

export const background = {
  title: "Background",
  srTitle: "Background and experience",
  columns: { when: "When", where: "Where", role: "Role" },
  rows: [
    {
      when: "2019–20",
      where: "HR Profiling Solutions",
      tag: "Google Ads",
      role: "Digital Marketing Specialist (eight months)",
    },
    {
      when: "2020",
      where: "PixelWheels",
      tag: "Freelance",
      role: "Salesforce automation, website upgrade, Google Ads setup",
    },
    {
      when: "Agency years",
      where: "Strategy Creative",
      tag: "Agency",
      role: "Digital marketing — SEO/GEO, AI and Webflow",
    },
    {
      when: "2023",
      where: "Scalr · Logicstar",
      tag: "NZBN",
      role: "Registered as a sole trader",
    },
  ] satisfies BackgroundRow[],
  quoteIds: ["courtney-hubbard", "matt-innes"] as const,
} as const

/* ─── What drives us → principles ───────────────────────────── */

export const drives = {
  label: "What drives us",
  title: "We don’t sell AI for its own sake. We give your week back.",
  lead: "The same rules apply to every job, whether it’s an automation, a Webflow site, a Google Ads account or an email flow.",
  principles: [
    {
      title: "Expert-led",
      body: "The person who scopes the work does the work. No juniors, no handoffs.",
    },
    {
      title: "Audit first",
      body: "We measure where your time goes before anything is built, so savings are real, not promised.",
    },
    {
      title: "Plain English",
      body: "No jargon in calls, proposals or reports. If something can’t be explained simply, it isn’t ready.",
    },
    {
      title: "You own every account",
      body: "Tools, data, domains and ad accounts stay in your name. No lock-in.",
    },
    {
      title: "A person checks it",
      body: "Anything customer-facing gets a human approval step before it goes out.",
    },
  ],
  images: [
    {
      src: "/v3/brand/laptop-ai-audit.jpg",
      alt: "Laptop showing an AI opportunity map that ranks repetitive tasks by impact, effort and risk",
      width: 2000,
      height: 1200,
    },
    {
      src: "/v3/brand/banner-navy-automation.jpg",
      alt: "Phone showing an enquiry automation with a reply waiting for a person to approve it",
      width: 2000,
      height: 1200,
    },
  ] satisfies ImageAsset[],
} as const

/* ─── History → a short, honest timeline ────────────────────── */

export type JourneyNote = {
  year: string
  body: string
  icon: "flag" | "star" | "heart" | "target"
  tone: "note" | "mint" | "cream" | "ink"
}

export const journey = {
  label: "The journey",
  statement: ["Learned in agencies.", "Built for small teams.", "Still hands-on."],
  notes: [
    {
      year: "2019–20",
      body: "Digital Marketing Specialist at HR Profiling Solutions — Google Ads, plus content marketing and design.",
      icon: "flag",
      tone: "note",
    },
    {
      year: "2020",
      body: "Freelance digital specialist: Salesforce automation, a website upgrade and Google Ads for a local business owner.",
      icon: "star",
      tone: "cream",
    },
    {
      year: "2023",
      body: "Scalr registered on the NZBN as a sole trader, trading as Scalr · Logicstar.",
      icon: "heart",
      tone: "mint",
    },
    {
      year: "Today",
      body: "AI consulting first — audits, automations and training — alongside Webflow sites, Google Ads and email.",
      icon: "target",
      tone: "ink",
    },
  ] satisfies JourneyNote[],
} as const
