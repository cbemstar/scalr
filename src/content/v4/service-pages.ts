/**
 * Local service pages: /web-design-christchurch, /seo-christchurch, /google-ads-christchurch and
 * /websites-for-tradies. One shared template (components/v4/service-page.tsx) reads everything here.
 *
 * Target searches (OpenSEO, NZ, 13 Dec 2026):
 *   website design christchurch 880/mo (KD 18) · web design christchurch 210 (KD 0)
 *   seo christchurch 720 (KD 2) · google ads christchurch 70 (KD 0)
 *   website for tradies 40 · web design for tradies 30
 *
 * Guardrails (same as the rest of v4): NZ English; curly quotes; no prices (added only once Karan
 * sets them); no guaranteed rankings, leads or results; no invented clients, figures or reviews.
 */
import { v4Contact, type NavLink } from "./site"

export type ServicePageSlug =
  | "web-design-christchurch"
  | "seo-christchurch"
  | "google-ads-christchurch"
  | "websites-for-tradies"

export type ServicePage = {
  slug: ServicePageSlug
  path: `/${ServicePageSlug}`
  /** `title` is the whole <title>, brand included (60 characters or fewer). */
  meta: { title: string; description: string }
  /** schema.org Service name. */
  serviceType: string
  header: { label: string; title: string; lead: string }
  glance: { label: string; value: string }[]
  included: {
    label: string
    title: string
    items: { title: string; body: string }[]
  }
  fit: { label: string; title: string; items: string[] }
  steps: { label: string; title: string; items: { title: string; body: string }[] }
  /** Project whose real figures for this service are shown (needs `results` in projects.ts). */
  proof?: { project: string; title: string; link: string }
  /** Project slugs from content/v4/projects.ts. */
  work: string[]
  faq: { label: string; title: string; items: { id: string; question: string; answer: string }[] }
  /** Other service pages to link at the foot of the page. */
  related: ServicePageSlug[]
}

export const servicePageCtas = {
  book: { label: "Book a free intro call", href: v4Contact.bookingLink } satisfies NavLink,
  call: { label: `Call ${v4Contact.phone}`, href: v4Contact.tel } satisfies NavLink,
  message: { label: "Send a message", href: "#contact" } satisfies NavLink,
  asideNote: "Based in Christchurch, working with businesses across Canterbury and NZ. You deal with Karan directly.",
} as const

const sharedFaq = {
  own: {
    id: "own",
    question: "Who owns the website, ads account and data?",
    answer:
      "You do. Domains, website, Google Ads, Analytics and Business Profile are set up in your name, and I’m added as a user. If we stop working together, everything stays with you.",
  },
  remote: {
    id: "remote",
    question: "Do we need to meet in person?",
    answer:
      "No. I’m based in Christchurch but work by video call and email, so it’s easy to fit around a busy week. Businesses outside Canterbury work with me the same way.",
  },
  cost: {
    id: "cost",
    question: "How much does it cost?",
    answer:
      "It depends on the size of the job, so I give a fixed quote after a free 30-minute call. You’ll know the price and what’s included before anything starts.",
  },
} as const

export const servicePages: Record<ServicePageSlug, ServicePage> = {
  "web-design-christchurch": {
    slug: "web-design-christchurch",
    path: "/web-design-christchurch",
    meta: {
      title: "Website Design Christchurch for Small Business | Scalr",
      description:
        "Website design in Christchurch for small businesses: fast, clear sites built to turn visitors into calls and quote requests, with local SEO and tracking set up.",
    },
    serviceType: "Website design",
    header: {
      label: "Website design · Christchurch",
      title: "Website design for Christchurch businesses that need more enquiries",
      lead: "Most customers look at your website before they call. I build fast, clear sites that answer their questions, show why you’re the right choice and make it easy to get in touch, then set up tracking so you can see what the site brings in.",
    },
    glance: [
      { label: "Built for", value: "Calls, quote requests and bookings" },
      { label: "Platform", value: "Webflow, or Shopify for online stores" },
      { label: "Where", value: "Christchurch, Canterbury and NZ-wide" },
      { label: "Pricing", value: "Fixed quote after a free call" },
    ],
    included: {
      label: "What’s included",
      title: "A website set up to win work, not just look good",
      items: [
        {
          title: "Pages built around your services",
          body: "A clear page for each main service and the areas you cover, so people and Google can see exactly what you do and where.",
        },
        {
          title: "Easy ways to get in touch",
          body: "Click-to-call on mobile, a short quote form and enquiries that land in the right inbox.",
        },
        {
          title: "Local SEO basics",
          body: "Page titles, descriptions, structured data and a tidy Google Business Profile, so the site starts with good foundations.",
        },
        {
          title: "Tracking from day one",
          body: "Google Analytics and conversion tracking for forms and calls, so you know how many enquiries the site sends you.",
        },
        {
          title: "Fast on a phone",
          body: "Quick load times and layouts that work on a small screen, which is where most local searches happen.",
        },
        {
          title: "You can update it",
          body: "Change text, photos and services yourself in a visual editor, with a short handover so you’re not waiting on anyone.",
        },
      ],
    },
    fit: {
      label: "Good fit",
      title: "This suits you if",
      items: [
        "Your current site looks dated or doesn’t bring in enquiries",
        "You rely on word of mouth and want a steadier flow of work",
        "You want to run Google Ads but need a page worth sending people to",
        "You’d rather deal with one person than an agency team",
      ],
    },
    steps: {
      label: "How it works",
      title: "From first call to live site",
      items: [
        { title: "Free call", body: "We talk through your services, customers and what the site needs to do. You get a fixed quote." },
        { title: "Plan and words", body: "I map the pages and write or tidy the copy with you, so the site says what customers need to hear." },
        { title: "Design and build", body: "You see the design before it goes live and can ask for changes." },
        { title: "Launch and handover", body: "Tracking, Search Console and Business Profile are connected, and you get a short walkthrough." },
      ],
    },
    work: ["jetmaxx", "signature-homes", "ask-for-licensed", "made-of-gold"],
    faq: {
      label: "FAQs",
      title: "Website design questions",
      items: [
        sharedFaq.cost,
        {
          id: "who",
          question: "Will I be working with a web designer or an agency?",
          answer:
            "With me. I plan the pages, help with the words, then design and build the site, so there’s one person to talk to from the first call to launch. If your project needs a bigger team, I’ll tell you on the call.",
        },
        {
          id: "time",
          question: "How long does a new website take?",
          answer:
            "Most small business sites take a few weeks from the first call to launch. The biggest factor is usually getting the words and photos together, and I help with both.",
        },
        {
          id: "platform",
          question: "Why Webflow?",
          answer:
            "It’s fast, secure and easy to edit without plugins to keep patching. For online stores I use Shopify instead. If you already have a site you’re happy with, I can work on that too.",
        },
        sharedFaq.own,
        sharedFaq.remote,
      ],
    },
    related: ["websites-for-tradies", "seo-christchurch", "google-ads-christchurch"],
  },

  "seo-christchurch": {
    slug: "seo-christchurch",
    path: "/seo-christchurch",
    meta: {
      title: "SEO Christchurch | Local SEO for Small Business | Scalr",
      description:
        "Local SEO in Christchurch: Google Business Profile, service and suburb pages, reviews and plain-English reporting, so more local customers find you on Google.",
    },
    serviceType: "Local search engine optimisation",
    header: {
      label: "Local SEO · Christchurch",
      title: "Local SEO that helps Christchurch customers find you first",
      lead: "When someone nearby searches for what you do, the businesses in the map results and the first few links get most of the calls. I work on the things that move those results: your Google Business Profile, your service and area pages, and your reviews.",
    },
    glance: [
      { label: "Focus", value: "Google Maps and local search" },
      { label: "Reporting", value: "Monthly, in plain English" },
      { label: "Where", value: "Christchurch, Canterbury and NZ-wide" },
      { label: "Pricing", value: "Fixed monthly quote after a free call" },
    ],
    included: {
      label: "What’s included",
      title: "The local SEO work that makes the biggest difference",
      items: [
        {
          title: "Google Business Profile",
          body: "Categories, services, service areas, photos and regular posts, so your listing is complete and active.",
        },
        {
          title: "Service and suburb pages",
          body: "Pages written for the searches your customers actually use, such as a service plus the suburbs you cover.",
        },
        {
          title: "A simple reviews routine",
          body: "An easy way to ask happy customers for a Google review after each job, and help replying to them.",
        },
        {
          title: "Technical health",
          body: "Search Console set up, pages indexed, broken links fixed and site speed checked.",
        },
        {
          title: "Local listings",
          body: "Your business details kept consistent across the directories and listing sites that matter in NZ.",
        },
        {
          title: "Monthly report",
          body: "Which searches you show up for, how many calls and enquiries came from search, and what I’m doing next.",
        },
      ],
    },
    fit: {
      label: "Good fit",
      title: "This suits you if",
      items: [
        "Competitors show up on Google Maps and you don’t",
        "You have few Google reviews, or none",
        "Your website has one page for everything you do",
        "You want enquiries that don’t stop when ad spend stops",
      ],
    },
    steps: {
      label: "How it works",
      title: "Start with a check, then steady monthly work",
      items: [
        { title: "Free call", body: "We look at where you show up today and which searches matter most to your business." },
        { title: "Fix the basics", body: "Business Profile, Search Console and the quick technical fixes come first." },
        { title: "Build pages and reviews", body: "New service and area pages each month, plus the reviews routine." },
        { title: "Report and adjust", body: "A monthly report and catch-up, and the plan changes based on what’s working." },
      ],
    },
    work: ["jetmaxx", "ask-for-licensed"],
    faq: {
      label: "FAQs",
      title: "Local SEO questions",
      items: [
        sharedFaq.cost,
        {
          id: "agency",
          question: "Is Scalr an SEO agency?",
          answer:
            "No, it’s just me, Karan. The person you talk to does the work: your Business Profile, your service and area pages, the technical fixes and the monthly report. If you need a large content or link-building team, an agency will suit you better, and I’ll say so.",
        },
        {
          id: "how-long",
          question: "How long does SEO take to work?",
          answer:
            "Business Profile changes can help within weeks. New pages usually take a few months to settle into the results. I can’t promise a ranking, and nobody honest can, but you’ll see what’s changing in each monthly report.",
        },
        {
          id: "ads-or-seo",
          question: "Should I do SEO or Google Ads?",
          answer:
            "Ads can bring calls this week while SEO builds over months. Many small businesses start with Ads and add SEO, then lean on SEO more as it grows. I’ll tell you which makes sense for your budget.",
        },
        sharedFaq.own,
        sharedFaq.remote,
      ],
    },
    related: ["web-design-christchurch", "google-ads-christchurch", "websites-for-tradies"],
  },

  "google-ads-christchurch": {
    slug: "google-ads-christchurch",
    path: "/google-ads-christchurch",
    meta: {
      title: "Google Ads Management Christchurch | Scalr",
      description:
        "Google Ads management in Christchurch: search campaigns, conversion tracking and landing pages, with a plain-English monthly review of spend and enquiries.",
    },
    serviceType: "Google Ads management",
    header: {
      label: "Google Ads · Christchurch",
      title: "Google Ads that bring in calls and quote requests, not just clicks",
      lead: "I set up and run search campaigns for people already looking for what you do. Tracking comes first, so every month you can see what you spent, how many enquiries came in and what each one cost.",
    },
    glance: [
      { label: "Campaigns", value: "Google Search, built around enquiries" },
      { label: "Ad spend", value: "Paid directly to Google, in your account" },
      { label: "Reporting", value: "Monthly, in plain English" },
      { label: "Pricing", value: "Fixed monthly fee after a free call" },
    ],
    included: {
      label: "What’s included",
      title: "Everything needed to run Ads that pay their way",
      items: [
        {
          title: "Conversion tracking first",
          body: "Form submissions and calls tracked properly, so the campaigns learn from real enquiries rather than clicks.",
        },
        {
          title: "Search campaigns",
          body: "Campaigns grouped by service, with ads written for the way local customers search.",
        },
        {
          title: "Search terms checked",
          body: "Regular reviews of what people actually typed, with wasted searches blocked so budget goes to the right people.",
        },
        {
          title: "Pages that match the ad",
          body: "Ads point to the page for that service, and I suggest or build changes when a page lets enquiries slip away.",
        },
        {
          title: "Budget and bidding",
          body: "A daily budget you agree to, and bidding adjusted as the account learns.",
        },
        {
          title: "Monthly review",
          body: "Spend, enquiries and cost per enquiry in plain English, plus what I’m changing next month.",
        },
      ],
    },
    fit: {
      label: "Good fit",
      title: "This suits you if",
      items: [
        "You want more work soon and can set aside a monthly ad budget",
        "You’ve tried Google Ads before and couldn’t tell if it worked",
        "Your ads are running but nobody’s checking them",
        "You offer services people search for when they need them",
      ],
    },
    steps: {
      label: "How it works",
      title: "Tracking, launch, then monthly improvements",
      items: [
        { title: "Free call", body: "We agree the services to promote, the areas you cover and a starting budget." },
        { title: "Tracking and setup", body: "Conversion tracking is checked or set up before any money is spent." },
        { title: "Launch", body: "Campaigns go live and I watch them closely in the first few weeks." },
        { title: "Monthly review", body: "Search terms, budget and pages adjusted each month, with a short report." },
      ],
    },
    proof: {
      project: "jetmaxx",
      title: "What it brought in for Jetmaxx, a Christchurch exterior cleaning company",
      link: "Read the Jetmaxx case study",
    },
    work: ["jetmaxx", "ask-for-licensed"],
    faq: {
      label: "FAQs",
      title: "Google Ads questions",
      items: [
        sharedFaq.cost,
        {
          id: "budget",
          question: "How much should I spend on ads?",
          answer:
            "It depends on how competitive your services are and how many jobs you want. I’ll suggest a starting daily budget on our call, and you can change it any time. Ad spend goes straight to Google on your own card.",
        },
        {
          id: "existing",
          question: "Can you take over an account we already have?",
          answer:
            "Yes. I start by checking the tracking and the search terms you’ve been paying for, then fix what’s wasting money before adding anything new.",
        },
        sharedFaq.own,
        {
          id: "contract",
          question: "Is there a lock-in contract?",
          answer: "No. It’s month to month, and the account stays yours if you stop.",
        },
      ],
    },
    related: ["web-design-christchurch", "seo-christchurch", "websites-for-tradies"],
  },

  "websites-for-tradies": {
    slug: "websites-for-tradies",
    path: "/websites-for-tradies",
    meta: {
      title: "Websites for Tradies NZ | More Quote Requests | Scalr",
      description:
        "Websites for NZ tradies: clear service pages, click-to-call, quote forms and local SEO, plus Google Ads and enquiry follow-up when you want them.",
    },
    serviceType: "Website design for trades businesses",
    header: {
      label: "Websites for tradies",
      title: "Websites for tradies that turn searches into quote requests",
      lead: "Builders, plumbers, electricians, landscapers, cleaners and other home services: your customers search on their phone, compare two or three businesses and call the one that looks trustworthy and easy to reach. I build the site, the Google listing and, if you want, the ads that make you that business.",
    },
    glance: [
      { label: "Built for", value: "Calls and quote requests from your area" },
      { label: "Includes", value: "Service pages, quote form, click-to-call" },
      { label: "Where", value: "Canterbury and NZ-wide" },
      { label: "Pricing", value: "Fixed quote after a free call" },
    ],
    included: {
      label: "What’s included",
      title: "What a tradie website needs to win the job",
      items: [
        {
          title: "A page for each service",
          body: "Separate pages for each job you want more of, so customers and Google find the right one.",
        },
        {
          title: "The areas you cover",
          body: "Suburbs and towns listed clearly, with pages for your main areas.",
        },
        {
          title: "Call and quote buttons",
          body: "Click-to-call and a short quote form that works on a phone.",
        },
        {
          title: "Proof that builds trust",
          body: "Licences, guarantees, before-and-after photos and Google reviews where people will see them.",
        },
        {
          title: "Google Business Profile",
          body: "Set up or tidied, with your services and areas, so you can show on Google Maps.",
        },
        {
          title: "No missed enquiries",
          body: "Optional follow-up: an instant reply to web enquiries and a text back when you miss a call on the tools.",
        },
      ],
    },
    fit: {
      label: "Good fit",
      title: "This suits you if",
      items: [
        "Most of your work comes from word of mouth and you want more control",
        "Your site is old, slow or hard to use on a phone",
        "You miss calls while you’re on a job",
        "You want to run Google Ads to fill quieter weeks",
      ],
    },
    steps: {
      label: "How it works",
      title: "Simple, and it fits around the job",
      items: [
        { title: "Free call", body: "A 30-minute video call at a time that suits you. You get a fixed quote." },
        { title: "Photos and details", body: "Send me photos of your work and the services you offer. I write the words." },
        { title: "Build and check", body: "You see the site before it goes live and can ask for changes." },
        { title: "Go live and get found", body: "Business Profile, tracking and Search Console are connected on launch day." },
      ],
    },
    work: ["jetmaxx", "ask-for-licensed"],
    faq: {
      label: "FAQs",
      title: "Questions from tradies",
      items: [
        sharedFaq.cost,
        {
          id: "time",
          question: "I’m flat out. How much of my time does this take?",
          answer:
            "Usually one call at the start, sending photos and a quick look before launch. I write the words and handle the setup.",
        },
        {
          id: "missed-calls",
          question: "Can it help when I miss calls on the tools?",
          answer:
            "Yes. I can set up a text that goes back to anyone whose call you miss, and an instant reply to web enquiries, so the customer knows you’ll be in touch.",
        },
        sharedFaq.own,
        sharedFaq.remote,
      ],
    },
    related: ["web-design-christchurch", "google-ads-christchurch", "seo-christchurch"],
  },
}

export const servicePageList = Object.values(servicePages)

/** Short names for cross-links and the footer. */
export const servicePageNav: Record<ServicePageSlug, string> = {
  "web-design-christchurch": "Website design Christchurch",
  "seo-christchurch": "Local SEO Christchurch",
  "google-ads-christchurch": "Google Ads Christchurch",
  "websites-for-tradies": "Websites for tradies",
}
