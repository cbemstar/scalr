/**
 * v3 About page copy (Luxina “About” layout, Scalr content). NZ English, curly quotes.
 * Honesty guardrails: Scalr is one person (Karan) — no invented team, awards, client counts or
 * years in business. Template images are flagged `placeholder` (data attribute in the DOM).
 */
import { siteConfig } from "@/config/site"

import type { ImageAsset, SectionHeader } from "./home"
import { primaryCta, type ButtonLink } from "./site"

export type AboutStat = {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  label: string
  /** Optional citation (research figures); Scalr facts have none. */
  source?: { name: string; year: number; url: string }
}

export const aboutMeta = {
  title: "About Scalr — founder-led AI and marketing studio in Christchurch",
  description:
    "Scalr is Karan, a Christchurch-based consultant with 6+ years in digital marketing. Practical AI and automation plus Webflow, Google Ads and email for NZ small businesses.",
} as const

export const aboutHero = {
  title: "Practical AI, built by someone who’s run the marketing",
  image: {
    src: "/v3/brand/banner-navy-assistant.jpg",
    alt: "Phone on a navy pedestal showing an AI assistant drafting a customer reply for a person to review",
    width: 2133,
    height: 1200,
  } satisfies ImageAsset,
  imagePlaceholder: false,
  video: {
    caption: "A two-minute look at how an AI audit works",
    // TODO: record the walkthrough video and link/embed it here. Until then this is a still poster.
    poster: {
      src: "/v3/brand/poster-ai-audit.jpg",
      alt: "Video poster: an AI opportunity map ranking tasks by impact, effort and risk",
      width: 960,
      height: 544,
    } satisfies ImageAsset,
    status: "Video coming soon",
    placeholder: true,
  },
} as const

export const aboutIntro = {
  title: "Founder-led help to put AI to work in your business",
  lead: "Scalr is me, Karan — 6+ years in digital marketing, and tired of watching small teams lose hours to admin that AI could handle. I find the work worth automating and set it up in the tools you already use, then build the sites, ads and email that bring in enquiries. On-site across Canterbury, remote across NZ.",
  button: primaryCta,
  image: {
    src: "/v3/brand/phone-week.jpg",
    alt: "Phone showing a weekly summary: inbox triaged, quotes drafted for review and an on-site team training session",
    width: 900,
    height: 1200,
  } satisfies ImageAsset,
  imagePlaceholder: false,
} as const

export const aboutStats = {
  label: "Scalr at a glance",
  items: [
    { value: 6, suffix: "+", label: "Years in digital marketing" },
    { value: 4, label: "Services, one point of contact" },
    { value: 1, label: "Founder on every project" },
    {
      value: 52,
      suffix: "%",
      label: "of NZ businesses already use AI",
      source: {
        name: "MBIE / Stats NZ",
        year: 2026,
        url: "https://www.mbie.govt.nz/about/news/new-zealand-businesses-report-productivity-gains-from-ai",
      },
    },
  ] satisfies AboutStat[],
} as const

export const aboutApproach = {
  title: "Our approach",
  paragraphs: [
    "Audit first, then automate the boring. We map where your week goes, agree a baseline and pick the few tasks where AI will make the biggest difference — inbox triage, quotes, follow-ups, reporting — before anything gets built.",
    "A person stays in the loop on anything customer-facing, your data stays in business-grade tools under the Privacy Act 2020, and we measure the hours actually saved against that baseline. No hype, no guarantees — just work you can check.",
  ],
} as const

export type TeamCard =
  | {
      kind: "person"
      name: string
      role: string
      image: ImageAsset
      placeholder?: boolean
    }
  | {
      kind: "note"
      title: string
      body: string
      link?: ButtonLink
    }

export const aboutTeam = {
  header: {
    eyebrow: "Who you’ll work with",
    title: "One founder, the right specialists",
    lead: "Scalr is a one-person studio on purpose: you get the person doing the work, not an account manager. When a project needs extra hands, I bring in trusted specialists and stay accountable for the result.",
  } satisfies SectionHeader,
  cards: [
    {
      kind: "person",
      name: siteConfig.founder.name,
      role: "Founder & consultant",
      image: {
        src: "/v3/brand/karan.jpg",
        alt: "Karan, founder of Scalr",
        width: 460,
        height: 460,
      },
      placeholder: false,
    },
    {
      kind: "note",
      title: "How I work with partners",
      body: "Need photography, a copywriter or a specialist developer? I brief and manage them, keep one plan and one invoice, and tell you up front who’s involved and why.",
    },
    {
      kind: "note",
      title: "On-site in Canterbury",
      body: `Based in ${siteConfig.contact.location}. I visit businesses across Christchurch and Canterbury, and work remotely with teams anywhere in New Zealand.`,
    },
    {
      kind: "note",
      title: "A registered NZ business",
      body: `Scalr is a sole trader on the public NZ Business Register (NZBN ${siteConfig.business.nzbn}). You own every account, automation and site we set up.`,
      link: { label: "Verify on NZBN", href: siteConfig.business.nzbnPublicUrl, external: true },
    },
  ] satisfies TeamCard[],
} as const
