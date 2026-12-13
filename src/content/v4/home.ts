/**
 * v4 home page copy, in STORCK's section order. Section components read everything from here.
 * NZ English; curly quotes; no pricing; no invented results — every figure has a source.
 */
import { v4Contact, v4Routes, type ImageAsset, type NavLink, type Source } from "./site"
import { experienceLabel } from "./strengths"

export type SectionIntro = {
  /** Mono `[ LABEL ]`. */
  label: string
  title: string
  lead?: string
}

/* ─── 1. Hero ─────────────────────────────────────────────── */

export const hero = {
  categories: ["Websites", "Google Ads", "Local SEO", "AI follow-up"],
  title: "Websites and Google Ads that bring in enquiries",
  body: "A founder-led studio in Christchurch, run by a marketer who builds. I make your website, ads and Google listing work together so more of the right people call or ask for a quote, then use AI to take care of the follow-up.",
  card: {
    eyebrow: "Free 30-minute video call",
    title: "Book a free intro call",
    href: v4Contact.bookingLink,
    image: {
      src: "/v3/brand/karan.jpg",
      alt: "Karan, founder of Scalr",
      width: 460,
      height: 460,
    } satisfies ImageAsset,
  },
  primary: { label: "Start here — 4 minutes", href: v4Routes.start } satisfies NavLink,
  secondary: { label: "See services", href: v4Routes.services } satisfies NavLink,
} as const

/* ─── 2. About (sticky-note stats) ────────────────────────── */

export type NoteStat = {
  value: string
  label: string
  icon: "flag" | "target" | "key"
  source: Source
}

export const about = {
  intro: {
    label: "About",
    title: "I help Kiwi businesses get found, win more enquiries and spend less time on admin.",
    lead: "Most customers check your website or Google listing before they call. I build the site, run the ads and tidy your local search so they find you and get in touch, then put AI to work on the follow-up, with a person checking anything that matters.",
  } satisfies SectionIntro,
  stats: [
    {
      value: "~3 in 4",
      label: "Kiwis surveyed say a business’s website is the most important way to engage with it",
      icon: "flag",
      source: {
        name: "InternetNZ",
        year: 2025,
        url: "https://internetnz.nz/news-and-articles/nz-business-embracing-ai-but-missing-customer-connections/",
      },
    },
    {
      value: "47%",
      label: "of NZ businesses don’t have a website",
      icon: "target",
      source: {
        name: "InternetNZ",
        year: 2025,
        url: "https://internetnz.nz/news-and-articles/nz-business-embracing-ai-but-missing-customer-connections/",
      },
    },
    {
      value: "52%",
      label: "of NZ businesses (6+ staff) now use AI",
      icon: "key",
      source: {
        name: "MBIE / Stats NZ",
        year: 2026,
        url: "https://www.mbie.govt.nz/about/news/new-zealand-businesses-report-productivity-gains-from-ai",
      },
    },
  ] satisfies NoteStat[],
  /** Replaces STORCK's showreel lightbox: a real link to the process further down the page. */
  approach: { label: "How it works", href: "#how-it-works" },
} as const

/* ─── 3. Tools marquee ────────────────────────────────────── */

export const tools = {
  label: "Tools I work with",
  /** Plain text names — no third-party logo artwork, no partnership implied. */
  items: [
    "Claude",
    "ChatGPT",
    "Zapier",
    "Make",
    "Webflow",
    "Google Ads",
    "Klaviyo",
    "Mailchimp",
    "Xero",
    "HubSpot",
  ],
} as const

/* ─── 4. Work ─────────────────────────────────────────────── */

export const work = {
  title: "Projects",
  srTitle: "Selected work",
  allWork: { label: "All work", href: v4Routes.work } satisfies NavLink,
} as const

/* ─── 5. Services ─────────────────────────────────────────── */

export type ServiceCard = {
  id: string
  title: string
  body: string
  /** Extra line for the lead service (the AI path). */
  steps?: string[]
  tags: string[]
  /** Dark pill after the tags (STORCK's “+N”). */
  note: string
  image: ImageAsset
  /** Service page for this card, if it has one. */
  link?: NavLink
}

export const services = {
  title: "Services",
  srTitle: "Services",
  items: [
    {
      id: "webflow",
      title: "Websites",
      body: "Fast, well-structured sites designed around how your customers decide — clear pages, quick load times and enquiry forms that land in the right inbox. Your team can update content without calling me.",
      tags: ["Webflow builds", "Redesigns", "CMS setup", "Technical SEO"],
      note: "You own the site",
      link: { label: "Website design in Christchurch", href: v4Routes.webDesign },
      image: {
        src: "/v4/visuals/websites.png",
        alt: "Wireframe of a small-business website on desktop and phone, with a book-a-call button",
        width: 2000,
        height: 1200,
      },
    },
    {
      id: "google-ads",
      title: "Google Ads management",
      body: "Search campaigns built around people already looking for what you do. Conversion tracking first, ads and landing pages that match, then a monthly review of spend and search terms in plain English.",
      tags: ["Search campaigns", "Conversion tracking", "Landing pages", "Monthly reviews"],
      note: "Plain-English reports",
      link: { label: "Google Ads in Christchurch", href: v4Routes.googleAds },
      image: {
        src: "/v4/visuals/google-ads.png",
        alt: "A search bar above a bar chart of enquiries by month",
        width: 900,
        height: 1200,
      },
    },
    {
      id: "ai-consulting",
      title: "AI follow-up & admin",
      body: "Once the enquiries come in, AI helps you keep up: instant replies, quote drafts, reminders and the admin behind them, set up in the tools you already use and with a person checking anything customer-facing.",
      steps: ["Audit", "Automations", "Assistants", "Training"],
      tags: ["AI time audit", "Zapier & Make", "Claude & ChatGPT assistants", "Team training"],
      note: "Remote, NZ-wide and beyond",
      image: {
        src: "/v4/visuals/ai-admin.png",
        alt: "Diagram: enquiry, quote and invoice tasks flow into AI, which prepares a draft for a person to approve",
        width: 2000,
        height: 1200,
      },
    },
    {
      id: "email",
      title: "Email marketing",
      body: "Branded templates that look right in every inbox, plus the flows that follow up for you — welcome series, enquiry nurture and re-booking reminders.",
      tags: ["Email templates", "Automated flows", "Klaviyo", "Mailchimp"],
      note: "List setup included",
      image: {
        src: "/v4/visuals/email.png",
        alt: "Timeline of three follow-up emails: welcome, day 3 and a review request after the job",
        width: 900,
        height: 1200,
      },
    },
  ] satisfies ServiceCard[],
} as const

/* ─── 6. Testimonials ─────────────────────────────────────── */

export const testimonials = {
  intro: {
    label: "Testimonials",
    title: "What managers, colleagues and clients say about working with Karan.",
  } satisfies SectionIntro,
  summary: {
    eyebrow: "On LinkedIn",
    value: "5",
    valueLabel: "recommendations",
    body: "From a manager, colleagues and a client — word for word.",
    link: { label: "Read them on LinkedIn", href: v4Contact.linkedin, external: true } satisfies NavLink,
  },
  /** Black card (STORCK “25+ Design Awards”) — a fact from the live site. */
  fact: `${experienceLabel} in digital marketing`,
  /** Big quote card (replaces STORCK's video card). */
  featuredId: "matt-innes",
  /** Small slide-in card (STORCK “72% Clients Return”). */
  range: "Recommended 2020–2026",
  /** Handwritten card: a short verbatim fragment of a real recommendation. */
  hand: { id: "mark-bridgwater", fragment: "Karan is the perfect balance of technician and innovator." },
  /** Remaining recommendations, shown in full in the row below. */
  restIds: ["mark-bridgwater", "chris-flack", "courtney-hubbard", "jeremy-caird"],
} as const

/* ─── 7. How it works (STORCK case study) ─────────────────── */

export const howItWorks = {
  intro: {
    label: "How it works",
    title: "Start small, measure the time saved, then build on it.",
  } satisfies SectionIntro,
  image: {
    step: "01 — Free call",
    title: "Every project starts with your week, not the tech.",
    link: { label: "Book a free intro call", href: v4Contact.bookingLink } satisfies NavLink,
    image: {
      src: "/v4/visuals/intro-call.png",
      alt: "A calendar with one day booked for a free 30-minute video call",
      width: 2000,
      height: 1200,
    } satisfies ImageAsset,
  },
  map: {
    step: "02 — AI time audit",
    title: "Opportunity map",
    body: "Every repetitive task ranked by impact, effort and risk.",
    tiers: ["Quick wins", "Next", "Later"],
  },
  baseline: {
    step: "03 — Build",
    title: "Baseline first",
    body: "Time per task is agreed before anything is built, then one to three workflows go live with a human approval step.",
  },
  report: {
    step: "04 — Support",
    title: "Monthly report",
    body: "Automations kept running as your apps change, with hours saved reported against the baseline.",
  },
} as const

/* ─── 8. Ways to work together (STORCK pricing — no prices) ── */

export const engage = {
  title: "Together",
  srTitle: "Ways to work together",
  cards: [
    {
      id: "audit-call",
      tone: "light",
      icon: "flag",
      eyebrow: "Start here",
      headline: "Free 30-minute intro call.",
      headlineMuted: "No pitch, no jargon.",
      slot: "Free",
      slotNote: "30 minutes",
      cta: { label: "Book a call", href: v4Contact.bookingLink } satisfies NavLink,
      quoteId: "jeremy-caird",
      quote: "Karan went above and beyond to deliver the required outcomes.",
      features: [
        "A look at your website, ads and admin",
        "Two or three ideas worth trying first",
        "Honest advice on tools and data",
        "By video call, wherever you are",
        "No obligation afterwards",
        "A short written summary",
      ],
    },
    {
      id: "partner",
      tone: "dark",
      icon: "star",
      eyebrow: "Monthly support",
      headline: "For teams ready to keep going.",
      headlineMuted: "Month to month.",
      slot: "Monthly",
      slotNote: "starting with an AI time audit",
      cta: { label: "See monthly support", href: v4Routes.monthlySupport } satisfies NavLink,
      quoteId: "chris-flack",
      quote: "Smart, reliable, and easy to work with.",
      features: [
        "Improvements each month, agreed with you",
        "Upkeep when your tools change",
        "A monthly video catch-up",
        "A one-page monthly report",
        "Website, ads or email can be added",
        "Month to month, cancel any time",
      ],
    },
  ],
} as const

/* ─── 9. Team (founder) ───────────────────────────────────── */

export const team = {
  title: "Built by a founder who does the work",
  body: "I’m Karan — a marketer who builds. Years of campaigns, funnels and Webflow sites, now helping New Zealand businesses win more work online and spend less time on admin.",
  button: { label: "About Scalr", href: v4Routes.about } satisfies NavLink,
  image: {
    src: "/v4/visuals/founder.png",
    alt: "",
    width: 2133,
    height: 1200,
  } satisfies ImageAsset,
  stats: [
    { value: "8+", title: "Years in digital marketing", body: "Campaigns, funnels and websites" },
    { value: "1", title: "Point of contact", body: "You deal with Karan directly" },
    { value: "NZ", title: "Based in Christchurch", body: "Working remotely, NZ-wide and beyond" },
  ],
} as const

/* ─── 10. Blog ────────────────────────────────────────────── */

export const blog = {
  title: "Articles",
  srTitle: "Articles",
  bar: "Practical notes on AI for small businesses — only when they’re worth your time.",
  seeAll: { label: "See all", href: v4Routes.blog } satisfies NavLink,
} as const

/* ─── 11. FAQ ─────────────────────────────────────────────── */

export const faq = {
  intro: {
    label: "FAQs",
    title: "Answers to the questions that matter.",
  } satisfies SectionIntro,
  side: {
    title: "Questions before we start?",
    body: "Ask anything — you’ll get a straight answer from the person doing the work.",
    cta: { label: "Book a call", href: v4Contact.bookingLink } satisfies NavLink,
  },
} as const
