/**
 * /v3/ai-consulting — copy and data. Components read everything from here (no copy in JSX).
 *
 * Target keywords (OpenSEO, NZ): ai consultant / ai consulting (140/mo, KD 3), ai consultant nz,
 * ai training nz, ai automation nz.
 * Sources: ai-research brief (Dec 2026) — only figures marked "primary seen" are published here.
 * Guardrails: NZ English; no prices; no guaranteed hours, dollars or ROI; no invented clients,
 * testimonials or case studies; no partner/certification claims; a person reviews anything
 * customer-facing, financial or clinical.
 */
import type { FaqItem } from "./faq"
import type { ImageAsset, SectionHeader, Stat } from "./home"
import { primaryCta, v3Routes, type ButtonLink, type Link } from "./site"

/* ─── Shared landing-page shapes (also used by web-design-christchurch.ts) ─── */

export type PageSeo = {
  /** ≤ 60 characters, used as an absolute title. */
  title: string
  /** ≤ 155 characters. */
  description: string
  path: string
  /** Breadcrumb label for this page. */
  breadcrumb: string
}

export type DetailRow = { label: string; value: string }

/** Project-detail style hero: tag, H1, lead + buttons, details table, wide image. */
export type DetailHeroContent = {
  tag: string
  title: string
  lead: string
  primary: ButtonLink
  secondary?: ButtonLink
  detailsLabel: string
  details: DetailRow[]
  image: ImageAsset
  /** Image is a Luxina template placeholder. */
  imagePlaceholder?: boolean
}

export type FaqSectionContent = {
  header: SectionHeader
  items: FaqItem[]
}

/* ─── SEO ─── */

export const aiConsultingSeo: PageSeo = {
  title: "AI Consultant for NZ Small Businesses | Scalr Christchurch",
  description:
    "Expert AI consulting for Christchurch, Canterbury and NZ small businesses: an AI audit, automations, custom assistants, team training and ongoing support.",
  path: v3Routes.aiConsulting,
  breadcrumb: "AI consulting",
}

/* ─── Hero ─── */

export const aiHero: DetailHeroContent = {
  tag: "AI consulting · Christchurch & NZ",
  title: "AI consulting for small businesses in Christchurch and across New Zealand",
  lead: "I’m Karan, founder of Scalr. I help owner-led teams work out where AI genuinely saves time, then put it to work inside the tools you already use — Gmail or Outlook, Xero, your CRM, your website — with a person checking anything that matters.",
  primary: primaryCta,
  secondary: { label: "See how it works", href: "#offer", variant: "secondary" },
  detailsLabel: "At a glance",
  details: [
    { label: "Who it’s for", value: "Small businesses, 5–50 staff" },
    { label: "Where", value: "On-site in Canterbury, video NZ-wide" },
    { label: "How we work", value: "Audit first, then a monthly retainer" },
    { label: "Tools", value: "Claude, ChatGPT, Copilot, Zapier, Make, n8n" },
  ],
  image: {
    src: "/v3/brand/laptop-ai-audit.jpg",
    alt: "Laptop showing an AI opportunity map that ranks a business’s repetitive tasks by impact, effort and risk",
    width: 2000,
    height: 1200,
  },
  imagePlaceholder: false,
}

/* ─── The problem ─── */

export const aiProblem = {
  header: {
    eyebrow: "The problem",
    title: "Most businesses have tried AI. Few have made it work.",
    lead: "Awareness isn’t the issue any more. The gap is knowing where to start, choosing tools, finding the time to set them up and trusting what comes out. That’s the job of an AI consultant.",
  } satisfies SectionHeader,
  statsLabel: "AI adoption research",
  stats: [
    {
      value: 52,
      suffix: "%",
      label: "of NZ businesses already use AI, and another 18% plan to",
      source: {
        name: "MBIE / Stats NZ",
        year: 2026,
        url: "https://www.mbie.govt.nz/about/news/new-zealand-businesses-report-productivity-gains-from-ai",
      },
    },
    {
      value: 4,
      suffix: " in 10",
      label: "NZ SMEs are unsure what AI could do for their business",
      source: {
        name: "MBIE",
        year: 2025,
        url: "https://www.mbie.govt.nz/business-and-employment/business/support-for-business/research-and-reports-for-small-business/ai-adoption-by-new-zealand-small-and-medium-sized-businesses",
      },
    },
    {
      value: 79,
      suffix: "%",
      label: "of Kiwi SMEs using AI are teaching themselves by trial and error",
      source: {
        name: "Xero",
        year: 2026,
        url: "https://blog.xero.com/nz/data-insights/kiwi-sme-ai-adoption-research/",
      },
    },
    {
      value: 14,
      suffix: "%",
      label: "of small businesses using AI have fully built it into core operations",
      source: {
        name: "Goldman Sachs 10,000 Small Businesses",
        year: 2026,
        url: "https://www.goldmansachs.com/pressroom/press-releases/2026/small-businesses-embrace-ai-but-need-training-and-support-to-fully-harness-it",
      },
    },
  ] satisfies Stat[],
  note: "Xero’s survey covers its own NZ customers; the Goldman Sachs figure is from US small businesses in its programme.",
} as const

/* ─── What I do: the offer ladder (dark accordion) ─── */

export type OfferStep = {
  id: string
  title: string
  /** Format · commercial model · typical timing (no prices). */
  format: string
  summary: string
  deliverables: string[]
  measures: string[]
}

export const aiOffer = {
  header: {
    eyebrow: "What I do",
    title: "From first call to ongoing partner",
    lead: "Start small, measure a baseline, automate what’s proven and keep a person in the loop. Each step stands on its own — most clients go from the audit to the monthly retainer.",
    button: { ...primaryCta, variant: "secondary" },
  } satisfies SectionHeader,
  labels: { deliverables: "What you get", measures: "How success is measured" },
  steps: [
    {
      id: "free-call",
      title: "Free AI audit call",
      format: "30 minutes · free · video or in person",
      summary:
        "We talk through how your week actually runs. I’ll point out two or three quick wins on the call and tell you honestly whether a full audit is worth it.",
      deliverables: ["Two or three quick wins to try straight away", "A clear recommendation on next steps"],
      measures: ["You leave knowing where AI fits — or that it doesn’t yet"],
    },
    {
      id: "audit",
      title: "AI Opportunity Audit",
      format: "Half-day workshop and report · fixed fee · 1–2 weeks",
      summary:
        "A workshop with you and key staff — on-site in Canterbury or by video — then a review of the tools you use: email, Xero, CRM, website, bookings. Every repetitive task is mapped with a rough time per week.",
      deliverables: [
        "Ranked opportunity map (impact × effort × risk)",
        "Three recommended quick wins with expected time-saving ranges",
        "Data and privacy check: what data goes where",
        "Tool shortlist with running costs",
        "One-page AI-use policy draft",
      ],
      measures: ["Baseline hours per week for each task, agreed before anything is built"],
    },
    {
      id: "automation",
      title: "Automation builds",
      format: "Project fee per workflow · about 1–4 weeks each",
      summary:
        "One to three workflows from the audit — inbox triage, quote drafting, lead follow-up — built in Zapier, Make or n8n around the apps you already pay for, with testing, error handling and a human approval step.",
      deliverables: ["Working automations", "A short video or SOP for each", "A run log", "A rollback plan"],
      measures: [
        "Hours saved against the baseline",
        "Response time (for example, first reply to a new lead)",
        "Error and rework rate",
        "Share of drafts approved without edits",
      ],
    },
    {
      id: "assistants",
      title: "Custom AI assistants",
      format: "Set up, connected and documented",
      summary:
        "Claude Projects, custom GPTs or Microsoft Copilot set up with your own documents — SOPs, price lists, tone guide — and connected through MCP connectors to Google Workspace, Microsoft 365, HubSpot or Shopify, with least-privilege access you can revoke.",
      deliverables: [
        "Configured assistants (for example, Quote Writer, SOP Helper, Review Responder)",
        "Instruction and prompt files you own",
        "Access and permissions register",
      ],
      measures: ["Weekly active users", "Time per task", "Staff satisfaction"],
    },
    {
      id: "training",
      title: "Team training & playbooks",
      format: "Half-day or 2 × 90-minute sessions",
      summary:
        "Hands-on training on your team’s real tasks: what good use looks like, what never to paste in, and how to check outputs before they go anywhere.",
      deliverables: [
        "Prompt playbook for your top 10–20 tasks",
        "AI-use policy: approved tools, data rules, review rules",
        "Quick-reference card",
      ],
      measures: ["Staff confidence before and after", "Adoption across the team", "Fewer unapproved tools in use"],
    },
    {
      id: "partner",
      title: "AI Operations Partner",
      format: "Monthly retainer · on-site or video",
      summary:
        "Your ongoing AI lead. Each month I add or improve one automation or assistant, keep everything running when apps change, and run a session with your team — then report what changed.",
      deliverables: [
        "One new or improved automation or assistant each month",
        "Upkeep and fixes when tools change",
        "A monthly 90-minute team session, on-site or by video",
        "A one-page hours-saved report and a quarterly roadmap refresh",
      ],
      measures: ["Cumulative hours saved", "Automation uptime", "Tool costs against time saved"],
    },
  ] satisfies OfferStep[],
} as const

/* ─── Where AI saves time: use cases by industry ─── */

export type UseCaseGroup = {
  id: string
  industry: string
  tasks: string[]
  tools: string
}

export const aiUseCases = {
  header: {
    eyebrow: "Where AI saves time",
    title: "The admin worth handing off",
    lead: "Typical starting points by industry. How much time each one saves depends on your volumes — so we measure a baseline first and report what actually changed.",
  } satisfies SectionHeader,
  toolsLabel: "Often with",
  groups: [
    {
      id: "trades",
      industry: "Trades",
      tasks: [
        "Quotes drafted from site notes and photos, ready to check and send",
        "Job notes turned into invoices in Xero",
        "Replies to Google reviews, with bad ones flagged to you",
        "Booking confirmations and reminders",
      ],
      tools: "Claude Projects, Xero, ServiceM8 or Tradify, Zapier",
    },
    {
      id: "accountants",
      industry: "Accountants & bookkeepers",
      tasks: [
        "Bills and receipts captured and coded, with exceptions flagged",
        "Client inbox sorted, with draft replies to approve",
        "Meeting notes summarised and logged against the client",
        "Quick summaries of rule changes and guidance",
      ],
      tools: "Xero, Dext or Hubdoc, Microsoft 365, Claude",
    },
    {
      id: "clinics",
      industry: "Clinics & allied health",
      tasks: [
        "Consult notes drafted by a scribe tool for the practitioner to check",
        "Common booking and pricing questions answered, then handed to staff",
        "Front-desk assistant over your own policies and procedures",
        "Review replies drafted in your clinic’s voice",
      ],
      tools: "Heidi Health or similar, your booking system, Claude",
    },
    {
      id: "hospitality",
      industry: "Hospitality",
      tasks: [
        "Review responses across Google and TripAdvisor",
        "Draft rosters from staff availability",
        "An SOP assistant for every shift",
        "A weekly sales summary in plain English",
      ],
      tools: "Google Business Profile, Deputy or Tanda, Claude, Make",
    },
    {
      id: "professional-services",
      industry: "Professional services",
      tasks: [
        "Inbox triage and draft replies in your tone",
        "Proposals drafted from templates and past work",
        "Call notes summarised straight into the CRM",
        "Fast first replies to new enquiries from your site and ads",
      ],
      tools: "Google Workspace or Microsoft 365, HubSpot, Claude, Zapier",
    },
    {
      id: "retail",
      industry: "Retail & ecommerce",
      tasks: [
        "Product descriptions, alt text and SEO copy in bulk",
        "Email flows: welcome, abandoned cart, win-back",
        "One post turned into social, email and Google updates",
        "A weekly sales and ads report with commentary",
      ],
      tools: "Shopify, Klaviyo or Mailchimp, GA4, Claude",
    },
  ] satisfies UseCaseGroup[],
} as const

/* ─── Responsible AI ─── */

export type TrustPoint = { id: string; title: string; body: string; link?: Link }

export const aiResponsible = {
  header: {
    eyebrow: "Responsible AI",
    title: "Safe by design, not as an afterthought",
    lead: "Every workflow is planned against New Zealand law and government guidance before anything is connected. You stay in control of your data and your accounts.",
  } satisfies SectionHeader,
  points: [
    {
      id: "privacy-act",
      title: "Built around the Privacy Act 2020",
      body: "The Privacy Commissioner is clear that the Privacy Act applies to AI. Each workflow gets a data map — what goes where, including any offshore processing — and customer information isn’t put into an AI tool without a proper basis.",
      link: {
        label: "Privacy Commissioner: generative AI",
        href: "https://www.privacy.org.nz/resources-and-learning/a-z-topics/ai/generative-artificial-intelligence/",
        external: true,
      },
    },
    {
      id: "mbie",
      title: "Follows MBIE’s responsible AI guidance",
      body: "MBIE’s guidance for businesses recommends human oversight in proportion to the risk, and warns about reviewers who stop checking. Review steps are designed so they stay meaningful.",
      link: {
        label: "MBIE: Responsible AI guidance for businesses",
        href: "https://www.mbie.govt.nz/business-and-employment/business/support-for-business/responsible-ai-guidance-for-businesses",
        external: true,
      },
    },
    {
      id: "human-review",
      title: "A person reviews what matters",
      body: "Anything sent to a customer, and anything touching money or clinical records, is approved by a person first. Error rates are tracked so instructions keep getting tighter.",
    },
    {
      id: "business-grade",
      title: "Business-grade accounts only",
      body: "Team and business plans of Claude, ChatGPT and Microsoft Copilot, where your inputs aren’t used to train models by default — checked against each tool’s current terms.",
    },
    {
      id: "least-privilege",
      title: "Least-privilege access",
      body: "Assistants connect only to the folders, inboxes and records each task needs, and you can revoke access at any time. Health providers also get the Health Information Privacy Code applied.",
    },
    {
      id: "ownership",
      title: "You own everything",
      body: "Accounts, prompts, automations and documentation are set up in your name. If we stop working together, everything keeps running and stays yours.",
    },
  ] satisfies TrustPoint[],
} as const

/* ─── Local, on-site ─── */

export const aiLocal = {
  title: "Local, on-site in Christchurch and Canterbury",
  body: "Workshops and monthly team sessions happen in person — at your office, clinic, workshop or café — anywhere across Christchurch and Canterbury. Outside Canterbury, the same process runs by video across New Zealand.",
  areasLabel: "Areas served",
  areas: ["Christchurch", "Selwyn", "Waimakariri", "Wider Canterbury", "New Zealand by video"],
  button: primaryCta,
  image: {
    src: "/v3/brand/banner-navy-week.jpg",
    alt: "Phone on a navy pedestal showing a weekly summary with an on-site team training session in Christchurch",
    width: 2000,
    height: 1200,
  } satisfies ImageAsset,
  imagePlaceholder: false,
} as const

/* ─── FAQ ─── */

export const aiFaq: FaqSectionContent = {
  header: {
    eyebrow: "FAQs",
    title: "AI consulting questions, answered",
    lead: "The things owners ask before booking an audit. Anything else, ask on the free call.",
  },
  items: [
    {
      id: "what-does-an-ai-consultant-do",
      question: "What does an AI consultant do for a small business?",
      answer:
        "I find the repetitive work that eats your team’s week — inbox sorting, quotes, data entry, follow-ups, reporting — and decide with you where AI is worth using and where it isn’t. Then I set up assistants and automations inside your existing tools, train your team and measure the result against a baseline.",
    },
    {
      id: "is-my-data-safe",
      question: "Is my data safe?",
      answer:
        "I use business-grade AI accounts, where your data isn’t used to train models by default, and connect only the tools and folders each task needs. Before anything is built, I map where your data goes and check it against the Privacy Act 2020 and the Privacy Commissioner’s guidance on AI. Customer personal information isn’t put into AI tools without a proper basis, and you can revoke access at any time.",
    },
    {
      id: "do-i-need-technical-staff",
      question: "Do I need technical staff?",
      answer:
        "No. I do the setup, write plain-English instructions for each workflow and train your team. If something breaks when an app updates, the monthly retainer covers the fix.",
    },
    {
      id: "which-tools",
      question: "Which AI tools do you use?",
      answer:
        "Whatever suits your business — often Claude, ChatGPT or Microsoft Copilot, connected to Google Workspace or Microsoft 365, Xero, HubSpot and Shopify through built-in connectors, MCP or automation platforms like Zapier, Make and n8n. I recommend tools on fit and cost, not commission, and you own every account.",
    },
    {
      id: "how-quickly",
      question: "How quickly will we see time savings?",
      answer:
        "Most quick wins are live within a few weeks of the audit. How much time you save depends on your volumes, so I measure your starting point first and report actual hours saved — no guarantees. As a guide, independent research from the Federal Reserve Bank of St. Louis found generative AI users saved around 2 hours a week on average; targeted automations can save more on specific tasks.",
    },
    {
      id: "cost",
      question: "How much does AI consulting cost?",
      answer:
        "The first 30-minute call is free. The AI Opportunity Audit is a fixed fee, automation builds are quoted per workflow, and the AI Operations Partner is a monthly retainer. I quote after the call, once I know your team size and tools — so you only pay for what’s worth doing.",
    },
    {
      id: "what-if-it-doesnt-work",
      question: "What if it doesn’t work for us?",
      answer:
        "Then we find out early and cheaply. The audit tells you where AI fits before you commit to building anything, each automation is tested with a rollback plan, and results are measured against your baseline. If a workflow isn’t saving time, we change it or switch it off.",
    },
    {
      id: "will-ai-replace-staff",
      question: "Will AI replace my staff?",
      answer:
        "That isn’t the aim. The goal is to remove the repetitive parts of the job so your people spend more time with customers and on skilled work — with a person still reviewing anything that matters.",
    },
  ],
}

export const aiBreadcrumbs: Link[] = [
  { label: "Home", href: v3Routes.home },
  { label: aiConsultingSeo.breadcrumb, href: aiConsultingSeo.path },
]
