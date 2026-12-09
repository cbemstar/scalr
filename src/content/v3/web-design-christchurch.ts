/**
 * /v3/web-design-christchurch — local service page. Copy and data only.
 *
 * Target keywords (OpenSEO, NZ): website design christchurch (880/mo, KD 18),
 * web designer christchurch (390, KD 25), web design christchurch (210, KD 0).
 * Webflow is the "how", not the headline. Guardrails: NZ English; no prices; no guaranteed
 * rankings or leads; no invented clients or testimonials.
 */
import type {
  DetailHeroContent,
  FaqSectionContent,
  PageSeo,
} from "./ai-consulting"
import type { SectionHeader } from "./home"
import { v3Routes, type ButtonLink, type Link } from "./site"

export const webDesignPath = "/v3/web-design-christchurch"

const websiteCta: ButtonLink = {
  label: "Book a free website call",
  href: v3Routes.contact,
  variant: "primary",
}

export const webDesignSeo: PageSeo = {
  title: "Website Design Christchurch | Webflow Web Designer | Scalr",
  description:
    "Website design in Christchurch for small businesses: fast Webflow sites you can edit, Google Ads-ready landing pages and enquiry follow-up built in.",
  path: webDesignPath,
  breadcrumb: "Website design Christchurch",
}

export const webHero: DetailHeroContent = {
  tag: "Website design · Christchurch",
  title: "Website design for Christchurch small businesses",
  lead: "Fast, clear Webflow websites for Canterbury businesses — designed around how your customers decide, easy for your team to update, and ready for Google Ads, email and AI-powered follow-up from day one.",
  primary: websiteCta,
  secondary: { label: "What’s included", href: "#included", variant: "secondary" },
  detailsLabel: "At a glance",
  details: [
    { label: "Platform", value: "Webflow" },
    { label: "Where", value: "Christchurch & Canterbury, NZ-wide" },
    { label: "Built for", value: "Enquiries, bookings and calls" },
    { label: "Pricing", value: "Fixed quote after a free call" },
  ],
  image: {
    src: "/v3/brand/laptop-webflow-site.jpg",
    alt: "Laptop showing a Christchurch small business website with a book-a-visit button",
    width: 2000,
    height: 1200,
  },
  imagePlaceholder: false,
}

export type ReasonCard = { id: string; title: string; body: string }

export const webWhy = {
  header: {
    eyebrow: "Why Webflow",
    title: "A website that works as hard as you do",
    lead: "Most local customers check your website before they call. Webflow gives you a professionally designed site that loads fast, stays secure and doesn’t need a developer for every change.",
  } satisfies SectionHeader,
  reasons: [
    {
      id: "fast",
      title: "Fast and secure by default",
      body: "Managed hosting, SSL and a global CDN are included, with no plugins to patch — so the site stays quick on a phone in a carpark.",
    },
    {
      id: "editable",
      title: "Edit it yourself",
      body: "Change text, photos, team members, services or blog posts in the visual editor. No code, no waiting on anyone.",
    },
    {
      id: "seo",
      title: "Local SEO basics set up",
      body: "Clean page structure, titles and descriptions, structured data, and pages for the suburbs and services you actually want to be found for.",
    },
    {
      id: "grows",
      title: "Grows with the business",
      body: "Add landing pages for campaigns, a CMS for projects or articles, and connections to your CRM or email tool as you need them.",
    },
  ] satisfies ReasonCard[],
} as const

export type IncludedItem = { id: string; title: string; summary: string; tags: string[] }

export const webIncluded = {
  header: {
    eyebrow: "What’s included",
    title: "More than a nice-looking site",
    lead: "Every build is set up to turn visits into enquiries — and to plug into the ads, email and AI that follow them up.",
    button: { ...websiteCta, variant: "secondary" },
  } satisfies SectionHeader,
  items: [
    {
      id: "webflow-build",
      title: "Webflow design & build",
      summary:
        "Custom design (no off-the-shelf theme), built responsively in Webflow with a CMS where it helps, enquiry forms that land in the right inbox, analytics and a handover session so your team can update it.",
      tags: ["Custom design", "Responsive build", "CMS setup", "Handover training"],
    },
    {
      id: "ads-ready",
      title: "Google Ads-ready landing pages",
      summary:
        "Landing pages that match what people searched for, with conversion tracking set up before any ad spend — so if you run Google Ads, you can see which clicks turn into calls and enquiries.",
      tags: ["Landing pages", "Conversion tracking", "GA4", "Google Ads"],
    },
    {
      id: "email-hooks",
      title: "Email & automation hooks",
      summary:
        "Forms connected to your CRM or email tool — HubSpot, Mailchimp or Klaviyo — with welcome and follow-up emails, so new enquiries don’t sit unanswered.",
      tags: ["Form routing", "CRM", "Email flows", "Zapier or Make"],
    },
    {
      id: "ai-content",
      title: "AI-assisted content",
      summary:
        "Page copy drafted faster with AI from your own notes, reviewed and edited by a person, and optional fast first replies to new enquiries that you approve before they go out.",
      tags: ["Copy drafting", "Human-reviewed", "Enquiry replies", "Alt text"],
    },
  ] satisfies IncludedItem[],
} as const

export type ProcessStep = { id: string; number: string; title: string; body: string }

export const webProcess = {
  header: {
    eyebrow: "Process",
    title: "Three steps to a new site",
    lead: "Clear stages, a fixed quote and one person to deal with from start to finish.",
  } satisfies SectionHeader,
  steps: [
    {
      id: "call",
      number: "01",
      title: "Call and quote",
      body: "A free call about your customers, goals and current site. You get a fixed quote and a simple plan for the pages you need.",
    },
    {
      id: "build",
      number: "02",
      title: "Design and build",
      body: "Design first, then the Webflow build, with your feedback at each stage. Forms, tracking and SEO basics are set up and tested.",
    },
    {
      id: "launch",
      number: "03",
      title: "Launch and look after",
      body: "We go live, train your team to edit it, and agree what’s next — ads, email, AI follow-up or ongoing support.",
    },
  ] satisfies ProcessStep[],
  button: websiteCta,
} as const

export const webFaq: FaqSectionContent = {
  header: {
    eyebrow: "FAQs",
    title: "Website design questions",
    lead: "Common questions from Christchurch businesses planning a new site.",
  },
  items: [
    {
      id: "cost",
      question: "How much does a website cost?",
      answer:
        "It depends on the number of pages, the features you need and whether you want copy and ads set up too. After a free call you get a fixed quote — no hourly surprises.",
    },
    {
      id: "timeline",
      question: "How long does a new website take?",
      answer:
        "Most small business sites take a few weeks from the first call to launch. The biggest factor is usually how quickly content and feedback come back, so we agree a timeline up front.",
    },
    {
      id: "why-webflow",
      question: "Why Webflow and not WordPress?",
      answer:
        "Webflow includes hosting, security and updates, so there are no plugins to maintain, and its visual editor makes content changes easy for non-technical teams. If WordPress or Shopify suits your business better, we’ll say so.",
    },
    {
      id: "edit-myself",
      question: "Can I update the site myself?",
      answer:
        "Yes. Every site comes with a handover session and short how-to videos, so your team can change text, images and CMS items without calling us.",
    },
    {
      id: "seo-and-ads",
      question: "Do you help with SEO and Google Ads?",
      answer:
        "SEO basics are set up on every site. Google Ads management, email marketing and AI automations are separate services that plug straight into the site when you want them.",
    },
    {
      id: "local",
      question: "Are you based in Christchurch?",
      answer:
        "Yes — Scalr is a founder-led studio in Christchurch, so we can meet in person anywhere in Canterbury. We also build sites for businesses across New Zealand by video.",
    },
  ],
}

export const webBreadcrumbs: Link[] = [
  { label: "Home", href: v3Routes.home },
  { label: webDesignSeo.breadcrumb, href: webDesignSeo.path },
]
