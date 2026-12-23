/**
 * Karan's existing strengths (besides AI) — all facts from his public LinkedIn profile
 * (linkedin.com/in/cbemstar) and The Property Factory team page. No results/ROI figures on
 * purpose: they're self-reported and the site avoids outcome claims.
 * Confirmed by Karan: past client brands can be named; Property Factory role details below.
 */
import { v4Contact, type NavLink } from "./site"

export const experienceSince = 2018
export const experienceLabel = "8+ years"

export const strengthsSection = {
  label: "Before AI",
  title: "The work I’ve been doing for years.",
  lead: "AI is the newest tool. Underneath it is 8+ years of hands-on digital marketing — ads, websites, tracking, email and the systems behind them — in agencies, in-house and for my own clients.",
}

export type Strength = {
  id: string
  title: string
  body: string
  /** Concrete, verifiable examples from the LinkedIn profile. */
  proof: string[]
}

export const strengths: Strength[] = [
  {
    id: "ads-seo",
    title: "Google Ads & SEO",
    body: "Search, Shopping, YouTube, display and remarketing campaigns, plus technical SEO — since 2018.",
    proof: [
      "Managed Google Ads and SEO for around 45 businesses and organisations at a Christchurch agency",
      "Google Ads specialist roles in-house and agency-side",
    ],
  },
  {
    id: "web",
    title: "Webflow & Shopify websites",
    body: "Sites built to be easy to update and quick to load, with an enquiry path on every page.",
    proof: [
      "Co-developed the Signature Homes website",
      "Built the Madras Square and Ask for Licensed landing pages in Webflow",
      "Built Made of Gold and Texture Plants in Webflow, and Seddon Terrace on Shopify",
      "Webflow work for Crampton & Smith, Northside Dermatology and The IT Team",
    ],
  },
  {
    id: "tracking",
    title: "Tracking & reporting",
    body: "Knowing what actually brings enquiries in, before spending more on it.",
    proof: [
      "Conversion tracking through Google Tag Manager, GA4 custom events and data layers",
      "Meta and Pinterest pixel and event set-up",
      "Monthly client reports in Looker Studio",
    ],
  },
  {
    id: "systems",
    title: "CRM & automation",
    body: "The admin side of marketing: data in the right place, without copy-paste.",
    proof: [
      "Salesforce administration and process automation",
      "Teamwork CRM set-up with automations",
      "Airtable interfaces and syncing thousands of items with Whalesync",
    ],
  },
  {
    id: "email",
    title: "Email marketing",
    body: "Automated, segmented email that follows up for you.",
    proof: ["Email automation and segmentation for an NZ jewellery brand", "HTML email templates for a UK agency"],
  },
  {
    id: "teaching",
    title: "Teaching",
    body: "Explaining digital marketing in plain English is part of the job.",
    proof: ["Tutor for Yoobee College’s E-commerce micro-credential (2023)"],
  },
]

/** Brands worked on (as an employee or contractor). Text only — no logos. */
export const brandsWorkedOn = {
  label: "Brands I’ve worked on",
  note: "Some as an agency or in-house team member, some directly.",
  names: [
    "Jetmaxx",
    "Signature Homes",
    "Mike Greer Homes",
    "Harcourts Grenadier",
    "Environment Canterbury",
    "Ezi Car Rentals",
    "Energy Smart",
    "Untouched World",
    "Moreton Jewellery",
    "Made of Gold",
    "Texture Plants",
    "Crampton & Smith",
    "Northside Dermatology",
    "The IT Team",
  ],
}

export type CareerItem = { when: string; role: string; org: string; detail?: string }

/** Career timeline — newest first. Dates as on LinkedIn. */
export const career: CareerItem[] = [
  { when: "Now", role: "Marketing Executive", org: "The Property Factory", detail: "In-house marketing for an NZ new-build property agency: Google Ads, social media, the Webflow website, conversion tracking in Google Tag Manager and data analysis — with AI automating much of the process work." },
  { when: "2025–26", role: "Digital Strategist", org: "Strategy Creative", detail: "Co-developed the Signature Homes website and built the Madras Square and Ask for Licensed landing pages; Airtable, Whalesync and Webflow automation; media strategy." },
  { when: "2024–25", role: "Digital Marketing Specialist", org: "Innovate Digital" },
  { when: "2024", role: "Search Engine Marketing Specialist", org: "Imagic Creative Agency", detail: "Google Ads, SEO, tracking and Webflow sites for around 45 clients." },
  { when: "2023–24", role: "Digital Marketer & Web Developer", org: "Logicstar (now Scalr)", detail: "Built madeofgold.co.nz." },
  { when: "2023", role: "Short Course Tutor", org: "Yoobee College", detail: "E-commerce micro-credential." },
  { when: "2021–23", role: "Digital Marketing Specialist", org: "Moreton Jewellery", detail: "SEO, Google Ads and email automation." },
  { when: "2020–22", role: "Freelance digital specialist", org: "Saveawatt, Untouched World, Mokopounamu and others", detail: "Google Ads, SEO, websites, Salesforce and CRM automation." },
  { when: "2019–20", role: "Google Ads & Analytics Specialist", org: "HR Profiling Solutions" },
  { when: "2018", role: "Digital Marketing Executive", org: "PokerLauncher.com", detail: "SEO, social ads and content." },
]

export const linkedinCta: NavLink = {
  label: "Full history on LinkedIn",
  href: v4Contact.linkedin,
  external: true,
}
