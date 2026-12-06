/**
 * v4 home page copy, in STORCK's section order. Section components read everything from here.
 * NZ English; curly quotes; no pricing; no invented results — every figure has a source.
 */
import { v4Contact, v4Routes, type ImageAsset, type NavLink, type Source } from "./site"

export type SectionIntro = {
  /** Mono `[ LABEL ]`. */
  label: string
  title: string
  lead?: string
}

/* ─── 1. Hero ─────────────────────────────────────────────── */

export const hero = {
  /** Fit-to-width display word (STORCK “Design Studio”). Decorative; the h1 carries the meaning. */
  word: "Scalr",
  categories: ["AI consulting", "Webflow websites", "Google Ads", "Email marketing"],
  title: "Practical AI that gives small businesses time back",
  body: "A founder-led studio in Christchurch. We automate the admin with the tools you already use, then build the websites and ads that bring in work.",
  card: {
    eyebrow: "Free 30-minute call",
    title: "Book an AI audit call",
    href: v4Routes.contact,
    image: {
      src: "/v3/brand/karan.jpg",
      alt: "Karan, founder of Scalr",
      width: 460,
      height: 460,
    } satisfies ImageAsset,
  },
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
    title: "We help small businesses put AI to work, inside the tools they already use.",
    lead: "Most Kiwi businesses have tried AI. Few have made it stick. We map where your week goes, fix the right things first, and keep a person checking anything that matters.",
  } satisfies SectionIntro,
  stats: [
    {
      value: "52%",
      label: "of NZ businesses now use AI",
      icon: "flag",
      source: {
        name: "MBIE / Stats NZ",
        year: 2026,
        url: "https://www.mbie.govt.nz/about/news/new-zealand-businesses-report-productivity-gains-from-ai",
      },
    },
    {
      value: "4 in 10",
      label: "NZ SMEs don’t know what AI could do for them",
      icon: "target",
      source: {
        name: "MBIE",
        year: 2025,
        url: "https://www.mbie.govt.nz/business-and-employment/business/support-for-business/research-and-reports-for-small-business/ai-adoption-by-new-zealand-small-and-medium-sized-businesses",
      },
    },
    {
      value: "79%",
      label: "of Kiwi SMEs using AI are teaching themselves",
      icon: "key",
      source: {
        name: "Xero",
        year: 2026,
        url: "https://blog.xero.com/nz/data-insights/kiwi-sme-ai-adoption-research/",
      },
    },
  ] satisfies NoteStat[],
  /** Replaces STORCK's showreel lightbox: a real link to the process further down the page. */
  approach: { label: "How it works", href: "#how-it-works" },
} as const

/* ─── 3. Tools marquee ────────────────────────────────────── */

export const tools = {
  label: "Tools we work with",
  /** Plain text names — no third-party logo artwork, no partnership implied. */
  items: [
    "Claude",
    "ChatGPT",
    "Zapier",
    "Make",
    "n8n",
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
}

export const services = {
  title: "Services",
  srTitle: "Services",
  items: [
    {
      id: "ai-consulting",
      title: "AI consulting",
      body: "Expert-led and practical. We map where your team’s time goes, then put AI to work in the tools you already use — with a person checking anything customer-facing.",
      steps: ["Audit", "Automations", "Assistants", "Training"],
      tags: ["AI audit", "Zapier, Make & n8n", "Claude & ChatGPT assistants", "Team training"],
      note: "On-site in Christchurch",
      image: {
        src: "/v3/brand/laptop-ai-audit.jpg",
        alt: "Laptop showing an AI opportunity map that ranks repetitive tasks by impact, effort and risk",
        width: 2000,
        height: 1200,
      },
    },
    {
      id: "webflow",
      title: "Webflow websites",
      body: "Fast, well-structured sites designed around how your customers decide — clear pages, quick load times and enquiry forms that land in the right inbox. Your team can update content without calling us.",
      tags: ["Webflow builds", "Redesigns", "CMS setup", "Technical SEO"],
      note: "You own the site",
      image: {
        src: "/v3/brand/laptop-webflow-site.jpg",
        alt: "Laptop showing a small business website with a book-a-visit button",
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
      image: {
        src: "/v3/brand/phone-google-ads.jpg",
        alt: "Phone showing a search ads report with clicks, enquiries and top search terms",
        width: 900,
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
        src: "/v3/brand/phone-email.jpg",
        alt: "Phone showing a branded booking-confirmation email",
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
    link: { label: "Read on LinkedIn", href: v4Contact.linkedin, external: true } satisfies NavLink,
  },
  /** Black card (STORCK “25+ Design Awards”) — a fact from the live site. */
  fact: "6+ years in digital marketing",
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
    link: { label: "Book the call", href: v4Routes.contact } satisfies NavLink,
    image: {
      src: "/v3/brand/banner-navy-automation.jpg",
      alt: "Phone showing an enquiry automation: website form, AI summary, CRM and a reply waiting for approval",
      width: 2000,
      height: 1200,
    } satisfies ImageAsset,
  },
  map: {
    step: "02 — AI audit",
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
  /** Charts are illustrative shapes — they carry no data. */
  chartNote: "Illustrative — not client data.",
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
      headline: "Free 30-minute AI audit call.",
      headlineMuted: "No pitch, no jargon.",
      slot: "Free",
      slotNote: "30 minutes",
      cta: { label: "Book a call", href: v4Routes.contact } satisfies NavLink,
      quoteId: "jeremy-caird",
      quote: "Karan went above and beyond to deliver the required outcomes.",
      features: [
        "A look at where your week goes",
        "Two or three ideas worth trying first",
        "Honest advice on tools and data",
        "By video, or in person in Christchurch",
        "No obligation afterwards",
        "A short written summary",
      ],
    },
    {
      id: "partner",
      tone: "dark",
      icon: "star",
      eyebrow: "AI Operations Partner",
      headline: "For teams ready to keep going.",
      headlineMuted: "A monthly retainer.",
      slot: "Monthly",
      slotNote: "after an AI audit",
      cta: { label: "Talk to Karan", href: v4Routes.contact } satisfies NavLink,
      quoteId: "chris-flack",
      quote: "Smart, reliable, and easy to work with.",
      features: [
        "One new or improved automation a month",
        "Upkeep when your tools change",
        "A session with your team each month",
        "One-page hours-saved report",
        "Website, ads or email can be bundled",
        "Month to month after a short minimum",
      ],
    },
  ],
} as const

/* ─── 9. Team (founder) ───────────────────────────────────── */

export const team = {
  title: "Built by a founder who does the work",
  body: "I’m Karan — a marketer who builds. Years of campaigns, funnels and Webflow sites, now helping New Zealand businesses put AI to work.",
  button: { label: "About Scalr", href: v4Routes.about } satisfies NavLink,
  image: {
    src: "/v3/brand/banner-navy-assistant.jpg",
    alt: "",
    width: 2133,
    height: 1200,
  } satisfies ImageAsset,
  avatar: hero.card.image,
  stats: [
    { value: "6+", title: "Years in digital marketing", body: "Campaigns, funnels and websites" },
    { value: "1", title: "Point of contact", body: "The founder, start to finish" },
    { value: "NZ", title: "Based in Christchurch", body: "Projects and calls NZ-wide" },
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
    label: "FAQ’s",
    title: "Answers to the questions that matter.",
  } satisfies SectionIntro,
  side: {
    title: "Questions before we start?",
    body: "Ask anything — you’ll get a straight answer from the person doing the work.",
    cta: { label: "Book a call", href: v4Routes.contact } satisfies NavLink,
  },
} as const
