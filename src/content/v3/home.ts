/**
 * v3 home page copy. Section components read everything from here — no copy in JSX.
 * NZ English; curly quotes; non-breaking spaces ( ) between numbers and units.
 */
import { primaryCta, v3Routes, type ButtonLink } from "./site"

export type ImageAsset = {
  src: string
  alt: string
  width: number
  height: number
}

export type SectionHeader = {
  eyebrow: string
  title: string
  lead?: string
  button?: ButtonLink
}

export type Stat = {
  /** Final value; the counter animates 0 → value. */
  value: number
  /** Digits after the decimal point (e.g. 1 for 2.2). */
  decimals?: number
  prefix?: string
  /** Static suffix rendered after the number (“%”, “ in 10”). */
  suffix?: string
  label: string
  source: { name: string; year: number; url: string }
}

export const hero = {
  tag: "AI · Webflow · Google Ads — New Zealand",
  title: "Practical AI that gives small businesses time back",
  lead: "Scalr is a founder-led studio in Christchurch. We automate the admin with Claude and the tools you already use, then build the Webflow sites and Google Ads that bring in work.",
  primary: primaryCta,
  secondary: { label: "Explore services", href: "#services", variant: "secondary" } satisfies ButtonLink,
  /**
   * Three image columns (desktop). Phone/tablet show only the first image of column 1.
   * Scalr UI screens (one per service) on Craftwork's free “Clay Free Mockup” iPhone scene.
   */
  placeholder: false,
  columns: [
    [
      { src: "/v3/brand/phone-ai-assistant.jpg", alt: "Phone showing an AI assistant drafting a quote reply for a customer, ready for review", width: 900, height: 1200 },
      { src: "/v3/brand/phone-automation.jpg", alt: "Phone showing an automation that turns a website enquiry into a reply draft", width: 900, height: 1200 },
    ],
    [
      { src: "/v3/brand/phone-webflow-site.jpg", alt: "Phone showing a small business website with a book-a-visit button", width: 900, height: 1200 },
      { src: "/v3/brand/phone-google-ads.jpg", alt: "Phone showing a search ads report with clicks, enquiries and top search terms", width: 900, height: 1200 },
    ],
    [
      { src: "/v3/brand/phone-email.jpg", alt: "Phone showing a branded booking-confirmation email", width: 900, height: 1200 },
      { src: "/v3/brand/phone-week.jpg", alt: "Phone showing a weekly summary of tasks handled by automations", width: 900, height: 1200 },
    ],
  ] satisfies ImageAsset[][],
} as const

export const tools = {
  heading: "Tools we connect, automate and build with",
  /** Text wordmarks only — no third-party logo artwork. */
  items: [
    "Claude",
    "ChatGPT",
    "Microsoft Copilot",
    "Zapier",
    "Make",
    "n8n",
    "Webflow",
    "Google Ads",
    "Google Workspace",
    "Xero",
    "HubSpot",
    "Klaviyo",
  ],
} as const

export const aboutBanner = {
  title:
    "Big-business systems for small businesses, minus the jargon",
  button: { label: "About Scalr", href: v3Routes.about, variant: "secondary" } satisfies ButtonLink,
  image: {
    src: "/v3/brand/banner-navy-automation.jpg",
    alt: "Phone on a navy pedestal showing an enquiry automation: website form, AI summary, CRM and a reply waiting for approval",
    width: 2000,
    height: 1200,
  } satisfies ImageAsset,
  imagePlaceholder: false,
  statsLabel: "AI and small business in numbers",
  stats: [
    {
      value: 52,
      suffix: "%",
      label: "of NZ businesses now use AI",
      source: {
        name: "MBIE / Stats NZ",
        year: 2026,
        url: "https://www.mbie.govt.nz/about/news/new-zealand-businesses-report-productivity-gains-from-ai",
      },
    },
    {
      value: 4,
      suffix: " in 10",
      label: "NZ SMEs don’t know what AI could do for them",
      source: {
        name: "MBIE",
        year: 2025,
        url: "https://www.mbie.govt.nz/business-and-employment/business/support-for-business/research-and-reports-for-small-business/ai-adoption-by-new-zealand-small-and-medium-sized-businesses",
      },
    },
    {
      value: 2.2,
      decimals: 1,
      suffix: " hrs",
      label: "saved per week by the average gen-AI user",
      source: {
        name: "Federal Reserve Bank of St. Louis",
        year: 2025,
        url: "https://www.stlouisfed.org/on-the-economy/2025/feb/impact-generative-ai-work-productivity",
      },
    },
    {
      value: 79,
      suffix: "%",
      label: "of Kiwi SMEs using AI are teaching themselves",
      source: {
        name: "Xero",
        year: 2026,
        url: "https://blog.xero.com/nz/data-insights/kiwi-sme-ai-adoption-research/",
      },
    },
  ] satisfies Stat[],
} as const

export const projectsSection: SectionHeader = {
  eyebrow: "Projects",
  title: "Here’s how we turn vision into thoughtful design and strategy",
  button: { label: "All projects", href: v3Routes.projects, variant: "primary" },
}

export const servicesSection: SectionHeader = {
  eyebrow: "Services",
  title: "What we do",
  lead: "Four services, one goal: fewer hours lost to admin and more of the right enquiries coming in. Start with AI, or with your website and ads — they work best together.",
  button: { ...primaryCta, variant: "secondary" },
}

export const testimonialsSection: SectionHeader = {
  eyebrow: "Testimonials",
  title: "Trusted by small businesses",
  lead: "Real stories from New Zealand businesses that wanted their time back — and more of the right enquiries coming in.",
}

export const articlesSection: SectionHeader = {
  eyebrow: "Articles",
  title: "Notes on AI, websites and ads that actually work",
  button: { label: "All articles", href: v3Routes.articles, variant: "primary" },
}

export const faqSection: SectionHeader = {
  eyebrow: "FAQs",
  title: "Answers to your questions",
  lead: "Curious about how AI fits a small business, what it costs you in time, or how we keep your data safe? Start here, then book a call.",
}
