/**
 * Service pages: /web-design-christchurch, /seo-christchurch, /google-ads-christchurch,
 * /websites-for-tradies and /email-marketing. One shared template (components/v4/service-page.tsx) reads everything here.
 *
 * Target searches (OpenSEO, NZ, 13 Dec 2026):
 *   website design christchurch 880/mo (KD 18) · web design christchurch 210 (KD 0)
 *   seo christchurch 720 (KD 2) · google ads christchurch 70 (KD 0)
 *   website for tradies 40 · web design for tradies 30
 *   email marketing 170 (KD 47) · email marketing nz 30 (KD 40), read 23 Dec 2026: small and
 *   competitive, so /email-marketing is written for people already on the site first.
 *
 * `guide` is the substance of each page: Karan's advice, in his voice. Rules about Google, Gmail or
 * NZ law carry a `source` link; re-read the source before changing one. `experience` lists only work
 * on his LinkedIn or in projects.ts.
 *
 * Guardrails (same as the rest of v4): NZ English; curly quotes; no prices (added only once Karan
 * sets them); no guaranteed rankings, leads or results; no invented clients, figures or reviews.
 */
import { v4Contact, v4Routes, type NavLink } from "./site"

export type ServicePageSlug =
  | "web-design-christchurch"
  | "seo-christchurch"
  | "google-ads-christchurch"
  | "websites-for-tradies"
  | "email-marketing"

export type GuideItem = {
  title: string
  body: string[]
  /** Where a rule or claim comes from. */
  source?: { label: string; href: string }
}

/** Icon beside each "what's included" item (components/v4/service-icon.tsx). */
export type ServiceIcon =
  | "bell"
  | "chart"
  | "contact"
  | "edit"
  | "filter"
  | "health"
  | "list"
  | "mail"
  | "map"
  | "pages"
  | "phone"
  | "reply"
  | "search"
  | "shield"
  | "star"
  | "store"
  | "target"
  | "template"
  | "wallet"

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
    items: { icon: ServiceIcon; title: string; body: string }[]
  }
  /** Practical advice, shown as a list of short reads. */
  guide: { label: string; title: string; items: GuideItem[] }
  /** Relevant background, with a link to the full history. */
  experience: { title: string; body: string[] }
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
  about: { label: "More about my background", href: v4Routes.about } satisfies NavLink,
  asideNote: "Based in Christchurch, working with businesses across Canterbury and NZ. You deal with Karan directly.",
} as const

const sharedFaq = {
  own: {
    id: "own",
    question: "Who owns the website, ads account and data?",
    answer:
      "You do. Domains, website, Google Ads, Analytics, Business Profile and email lists are set up in your name, and I’m added as a user. If we stop working together, everything stays with you.",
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
          icon: "pages",
          title: "Pages built around your services",
          body: "A clear page for each main service and the areas you cover, so people and Google can see exactly what you do and where.",
        },
        {
          icon: "contact",
          title: "Easy ways to get in touch",
          body: "Click-to-call on mobile, a short quote form and enquiries that land in the right inbox.",
        },
        {
          icon: "map",
          title: "Local SEO basics",
          body: "Page titles, descriptions, structured data and a tidy Google Business Profile, so the site starts with good foundations.",
        },
        {
          icon: "chart",
          title: "Tracking from day one",
          body: "Google Analytics and conversion tracking for forms and calls, so you know how many enquiries the site sends you.",
        },
        {
          icon: "phone",
          title: "Fast on a phone",
          body: "Quick load times and layouts that work on a small screen, which is where most local searches happen.",
        },
        {
          icon: "edit",
          title: "You can update it",
          body: "Change text, photos and services yourself in a visual editor, with a short handover so you’re not waiting on anyone.",
        },
      ],
    },
    guide: {
      label: "Good to know",
      title: "What makes a small business website work",
      items: [
        {
          title: "What each page has to do",
          body: [
            "Someone landing on a service page wants to know three things: do you do this, do you do it near me, and can I trust you? I answer all three near the top, with a way to get in touch beside them. Your process, photos and common questions sit further down for people who want more.",
            "For most small businesses that means a home page, a page for each main service, an about page with real people on it, some recent work and a contact page. You can start smaller and add pages later.",
          ],
        },
        {
          title: "New site, or fix the one you have?",
          body: [
            "You don’t always need a new website. If yours loads quickly and is easy to edit, clearer wording, better buttons and proper tracking may be enough, and that’s a smaller job.",
            "A rebuild makes more sense when the site is slow, awkward on a phone, hard to update or built around how the business used to run. I’ll tell you which one I’d do on the free call.",
          ],
        },
        {
          title: "Moving without losing your Google traffic",
          body: [
            "When page addresses change, old links and search results can end up at a dead end. Before a new site goes live I list the old pages, send each one to its closest new page and give Google the new sitemap through Search Console.",
          ],
        },
        {
          title: "What changes the price",
          body: [
            "Mostly the number of pages, who writes the words, whether you need new photos, and extras such as bookings or online payments.",
            "Running costs are separate: your domain, the website platform and any paid tools. Those are billed to you directly, so you can always see what you’re paying for.",
          ],
        },
      ],
    },
    experience: {
      title: "Sites I’ve worked on",
      body: [
        "At Strategy Creative I co-developed the Signature Homes website and built the landing pages for Madras Square and Ask for Licensed in Webflow. For my own clients I’ve built Made of Gold and redesigned the Jetmaxx site.",
        "I run Google Ads too, so I build pages with the enquiry in mind and set up the tracking to prove it.",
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
    work: ["jetmaxx", "signature-homes", "madras-square", "made-of-gold"],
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
        {
          id: "redesign",
          question: "Can you improve the website I already have?",
          answer:
            "Yes. I start with what’s stopping people from getting in touch, which might be slow pages, unclear wording or a form that doesn’t work well on a phone. If a rebuild would be better value, I’ll say so and explain why.",
        },
        {
          id: "need",
          question: "What do you need from me to start?",
          answer:
            "A list of your services, the areas you cover, your logo and any photos of your work. I help with the words. If your photos are thin, I’ll tell you which ones are worth taking.",
        },
        {
          id: "after",
          question: "What happens after the site goes live?",
          answer:
            "You can edit it yourself, and I show you how. If you’d rather hand it over, monthly support covers updates, checks and small improvements, month to month.",
        },
        sharedFaq.own,
        sharedFaq.remote,
      ],
    },
    related: ["websites-for-tradies", "seo-christchurch", "google-ads-christchurch", "email-marketing"],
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
          icon: "store",
          title: "Google Business Profile",
          body: "Categories, services, service areas, photos and regular posts, so your listing is complete and active.",
        },
        {
          icon: "pages",
          title: "Service and suburb pages",
          body: "Pages written for the searches your customers actually use, such as a service plus the suburbs you cover.",
        },
        {
          icon: "star",
          title: "A simple reviews routine",
          body: "An easy way to ask customers for a Google review after each job, and help replying to them.",
        },
        {
          icon: "health",
          title: "Technical health",
          body: "Search Console set up, pages indexed, broken links fixed and site speed checked.",
        },
        {
          icon: "list",
          title: "Local listings",
          body: "Your business details kept consistent across the directories and listing sites that matter in NZ.",
        },
        {
          icon: "chart",
          title: "Monthly report",
          body: "Which searches you show up for, how many calls and enquiries came from search, and what I’m doing next.",
        },
      ],
    },
    guide: {
      label: "Good to know",
      title: "How local search works",
      items: [
        {
          title: "What decides who shows up on the map",
          body: [
            "Google says local results are mainly based on relevance, distance and how well known a business is. You can’t change how far away someone is, and you can’t pay Google for a better spot.",
            "What you can do is choose the right categories, fill in every part of your profile, keep your hours and services correct and collect genuine reviews. That’s where I start.",
          ],
          source: { label: "Google: improve your local ranking", href: "https://support.google.com/business/answer/7091?hl=en" },
        },
        {
          title: "Suburb pages, done properly",
          body: [
            "A page for each area only helps when it says something true about that area: jobs you’ve done there, how far you travel or what’s different about the homes.",
            "Google’s spam rules cover near-identical pages made for different places that all send people to the same spot. I’d rather build three good area pages than thirty copies.",
          ],
          source: { label: "Google Search spam policies: doorway abuse", href: "https://developers.google.com/search/docs/essentials/spam-policies" },
        },
        {
          title: "Reviews without the awkwardness",
          body: [
            "Ask soon after the job, while it’s fresh, and send a direct link so it only takes a minute. Ask every customer, not only the ones you know are happy, and don’t offer anything in return.",
            "Reply to each review, including the odd bad one. The next customer reads your replies too.",
          ],
        },
        {
          title: "What the first few months look like",
          body: [
            "The first month is your profile, tracking and technical fixes. After that it’s pages for your main services and areas, plus the reviews routine.",
            "Search results move slowly, and not always up. So the report leads with calls, forms and the searches you’re showing up for, rather than one ranking.",
          ],
        },
      ],
    },
    experience: {
      title: "SEO work I’ve done",
      body: [
        "At Imagic Creative Agency in Christchurch I managed Google Ads and SEO for around 45 businesses and organisations, including Harcourts Grenadier, Environment Canterbury and Ezi Car Rentals. Before that I looked after SEO at Moreton Jewellery.",
        "I also run my own website, Colouring Nest, with thousands of pages. I deal with the same indexing and ranking questions there on my own time.",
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
    work: ["jetmaxx", "madras-square"],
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
        {
          id: "no-site",
          question: "Can I do local SEO without a website?",
          answer:
            "You can set up a Google Business Profile without one, and it’s worth doing. A website gives Google and your customers much more to go on, such as each service, the areas you cover and photos of your work, so the two work better together.",
        },
        {
          id: "links",
          question: "Do you buy links?",
          answer:
            "No. Buying links to push up rankings is against Google’s rules and can hurt your site. I’d rather earn mentions from suppliers, local groups and directories that make sense for your business.",
        },
        sharedFaq.own,
        sharedFaq.remote,
      ],
    },
    related: ["web-design-christchurch", "google-ads-christchurch", "websites-for-tradies", "email-marketing"],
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
          icon: "target",
          title: "Conversion tracking first",
          body: "Form submissions and calls tracked properly, so the campaigns learn from real enquiries rather than clicks.",
        },
        {
          icon: "search",
          title: "Search campaigns",
          body: "Campaigns grouped by service, with ads written for the way local customers search.",
        },
        {
          icon: "filter",
          title: "Search terms checked",
          body: "Regular reviews of what people actually typed, with wasted searches blocked so budget goes to the right people.",
        },
        {
          icon: "pages",
          title: "Pages that match the ad",
          body: "Ads point to the page for that service, and I suggest or build changes when a page lets enquiries slip away.",
        },
        {
          icon: "wallet",
          title: "Budget and bidding",
          body: "A daily budget you agree to, and bidding adjusted as the account learns.",
        },
        {
          icon: "chart",
          title: "Monthly review",
          body: "Spend, enquiries and cost per enquiry in plain English, plus what I’m changing next month.",
        },
      ],
    },
    guide: {
      label: "Good to know",
      title: "Where ad money goes wrong, and how I avoid it",
      items: [
        {
          title: "Counting the right things",
          body: [
            "If an account counts page views or button clicks as results, Google will go and find you more of those. I track what matters to you, such as a form that was sent or a tap on your phone number, and check that each one is only counted once.",
          ],
        },
        {
          title: "Keeping out the wrong searches",
          body: [
            "An ad for house washing can show to someone looking for a job, a DIY guide or a machine to hire. I read what people actually typed, more often in the first few weeks, and block the searches that will never turn into customers.",
          ],
        },
        {
          title: "Giving a campaign time to learn",
          body: [
            "A new campaign needs enquiries to learn from, so the first few weeks are about gathering information and cutting waste. Changing everything every few days makes it hard to see what worked.",
            "I make fewer changes, write them down and judge them by enquiries, not clicks.",
          ],
        },
        {
          title: "Search first, other campaigns later",
          body: [
            "I usually start with Search, because those people are already looking for what you do. Shopping suits online stores. Performance Max, YouTube and remarketing can help once the tracking is solid and there’s budget to test them.",
          ],
        },
      ],
    },
    experience: {
      title: "Accounts I’ve worked on",
      body: [
        "I’ve managed Google Ads in-house at Moreton Jewellery and at agencies for businesses such as Ezi Car Rentals, Energy Smart and Harcourts Grenadier. At Strategy Creative I worked on the campaign for Ask for Licensed.",
        "Today I run Google Ads for Jetmaxx, a Christchurch exterior cleaning company.",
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
        {
          id: "how-soon",
          question: "How soon will I get enquiries?",
          answer:
            "Ads can start showing soon after Google approves them, but the first few weeks are for learning what works. I can’t promise a number of enquiries. You’ll see what came in and what each one cost, every month.",
        },
        {
          id: "meta",
          question: "Do you run Facebook and Instagram ads too?",
          answer:
            "Yes. Google Ads reaches people who are already searching, while Facebook and Instagram are better for showing your work to people who aren’t looking yet. If your budget only covers one, I’ll tell you which I’d start with.",
        },
        sharedFaq.own,
        {
          id: "contract",
          question: "Is there a lock-in contract?",
          answer: "No. It’s month to month, and the account stays yours if you stop.",
        },
      ],
    },
    related: ["web-design-christchurch", "seo-christchurch", "websites-for-tradies", "email-marketing"],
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
          icon: "pages",
          title: "A page for each service",
          body: "Separate pages for each job you want more of, so customers and Google find the right one.",
        },
        {
          icon: "map",
          title: "The areas you cover",
          body: "Suburbs and towns listed clearly, with pages for your main areas.",
        },
        {
          icon: "contact",
          title: "Call and quote buttons",
          body: "Click-to-call and a short quote form that works on a phone.",
        },
        {
          icon: "shield",
          title: "Proof that builds trust",
          body: "Licences, guarantees, before-and-after photos and Google reviews where people will see them.",
        },
        {
          icon: "store",
          title: "Google Business Profile",
          body: "Set up or tidied, with your services and areas, so you can show on Google Maps.",
        },
        {
          icon: "bell",
          title: "No missed enquiries",
          body: "Optional follow-up: an instant reply to web enquiries and a text back when you miss a call on the tools.",
        },
      ],
    },
    guide: {
      label: "Good to know",
      title: "What helps customers pick you",
      items: [
        {
          title: "What people check before they call",
          body: [
            "They want to know that you do the job, that you work in their area and that you’ll turn up and do it properly. Photos of your own work, the suburbs you cover and recent reviews answer that faster than a paragraph about quality.",
          ],
        },
        {
          title: "Put your licence where people can see it",
          body: [
            "If your trade is licensed, show it on the site and link to the public register so people can check. Plumbers, gasfitters and drainlayers are on the Board’s register, and builders who do restricted work are on the Licensed Building Practitioners register.",
            "I worked on the Board’s Ask for Licensed campaign, which asks homeowners to do exactly that.",
          ],
          source: { label: "Ask for Licensed: check a licence", href: "https://www.askforlicensed.co.nz/" },
        },
        {
          title: "Photos from the job, not stock photos",
          body: [
            "Take a before and an after on your phone, in daylight, from the same spot. Check the customer is happy for you to use them, then send me the lot. I’ll pick, crop and shrink them so the site stays quick.",
          ],
        },
        {
          title: "Quote forms people finish",
          body: [
            "Name, phone, suburb and what needs doing is plenty to start with. Every extra box is a reason to give up halfway. I can add an automatic reply too, so the customer knows it arrived.",
          ],
        },
      ],
    },
    experience: {
      title: "Trades and building work I’ve done",
      body: [
        "I redesigned the Jetmaxx Water Blasting website, with a page for each service, and I run its Google Ads. I also worked on Ask for Licensed for the Plumbers, Gasfitters and Drainlayers Board.",
        "On the building side, I co-developed the Signature Homes website and built the Madras Square landing page for Mike Greer Homes, both with Strategy Creative.",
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
    work: ["jetmaxx", "signature-homes"],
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
        {
          id: "facebook",
          question: "I’ve got a Facebook page. Do I need a website?",
          answer:
            "Keep the Facebook page, it’s good for showing recent jobs. A website gives you a page for each service, something for Google to show in search and somewhere to send people from an ad. It also stays yours if Facebook changes its rules.",
        },
        {
          id: "small",
          question: "Can I start with something small?",
          answer:
            "Yes. A tidy home page, your main services and a quote form is a good first step. We can add area pages, ads and follow-up once the work is coming in.",
        },
        sharedFaq.own,
        sharedFaq.remote,
      ],
    },
    related: ["web-design-christchurch", "google-ads-christchurch", "seo-christchurch", "email-marketing"],
  },

  "email-marketing": {
    slug: "email-marketing",
    path: "/email-marketing",
    meta: {
      title: "Email Marketing NZ for Small Business | Scalr",
      description:
        "Email marketing for NZ small businesses: branded templates, welcome and quote follow-up emails, newsletters and sending setup in Mailchimp or Klaviyo.",
    },
    serviceType: "Email marketing",
    header: {
      label: "Email marketing · NZ",
      title: "Email marketing that follows up and brings customers back",
      lead: "You’ve already done the hard part: people have enquired, bought or booked. I set up the emails that keep in touch with them, from a quote follow-up that sends itself to a newsletter worth opening.",
    },
    glance: [
      { label: "Platforms", value: "Mailchimp or Klaviyo" },
      { label: "Good for", value: "Repeat work, quotes and online sales" },
      { label: "Where", value: "NZ-wide, all done remotely" },
      { label: "Pricing", value: "Fixed quote after a free call" },
    ],
    included: {
      label: "What’s included",
      title: "Set up once, then kept useful",
      items: [
        { icon: "template", title: "Branded templates", body: "Emails that match your website, read well on a phone and are easy for you to reuse." },
        { icon: "mail", title: "Welcome emails", body: "A short series for new subscribers or customers that explains what you do and what happens next." },
        { icon: "reply", title: "Quote and enquiry follow-up", body: "A friendly nudge when a quote goes quiet, so you don’t have to remember to send it." },
        { icon: "star", title: "Review and re-booking emails", body: "A thank you after the job with a review link, and a reminder when it’s due again." },
        { icon: "list", title: "A tidy list", body: "Contacts imported, duplicates cleaned up and people grouped, so the right email goes to the right customers." },
        { icon: "shield", title: "Sending setup and reports", body: "Your domain set up so emails are trusted, and a plain-English look at what people opened and clicked." },
      ],
    },
    guide: {
      label: "Good to know",
      title: "Before you send your first campaign",
      items: [
        {
          title: "Which emails to set up first",
          body: [
            "Start with the ones that send themselves: a welcome when someone joins, a follow-up on a quote and a message after the job. They keep working while you’re busy.",
            "A newsletter comes next, if you have something useful to say. Once a month is plenty for most small businesses, and a good one every two months beats a rushed one every week.",
          ],
        },
        {
          title: "NZ’s spam rules in short",
          body: [
            "You need permission to send marketing emails, each one has to say clearly who it’s from, and there must be a free, working way to unsubscribe. If someone asks to stop, you have five working days to act on it.",
            "I build the sender details and unsubscribe link into your templates. Then we go through your list together to check who has agreed to hear from you.",
          ],
          source: { label: "Department of Internal Affairs: three steps", href: "https://www.dia.govt.nz/Spam-Three-Steps" },
        },
        {
          title: "Landing in the inbox",
          body: [
            "Gmail expects every sender to verify the domain they send from, and asks more of anyone sending 5,000 or more messages a day. It comes down to a few records on your domain. I set those up and test them before the first campaign goes out.",
          ],
          source: { label: "Google: email sender guidelines", href: "https://support.google.com/mail/answer/81126?hl=en" },
        },
        {
          title: "Mailchimp or Klaviyo?",
          body: [
            "Mailchimp suits most service businesses: simple newsletters and a few automatic emails. Klaviyo is built around online stores, so it’s the better pick if you sell on Shopify and want emails based on what people bought.",
            "If you already pay for something else and it does the job, we’ll keep it.",
          ],
        },
      ],
    },
    experience: {
      title: "Email work I’ve done",
      body: [
        "At Moreton Jewellery I ran the email marketing alongside Google Ads, with automated emails and campaigns sent to different groups of customers. I also build HTML email templates for a UK agency.",
        "Because I work on websites and ads as well, I can connect the sign-up form, the follow-up emails and the tracking, so nothing gets lost between them.",
      ],
    },
    fit: {
      label: "Good fit",
      title: "This suits you if",
      items: [
        "You have past customers and rarely hear from them again",
        "Quotes go out and then go quiet",
        "You run an online store and send the same email to everyone",
        "You’ve been paying for Mailchimp and hardly use it",
      ],
    },
    steps: {
      label: "How it works",
      title: "From a messy list to emails that send themselves",
      items: [
        { title: "Free call", body: "We look at who’s on your list, what you send now and which emails would help most." },
        { title: "Set up", body: "Platform, domain records, templates and a clean, grouped list." },
        { title: "Write and test", body: "I draft the emails, you check they sound like you, and we test them before they go out." },
        { title: "Send and improve", body: "The automatic emails go live, and we adjust them based on replies, clicks and bookings." },
      ],
    },
    work: [],
    faq: {
      label: "FAQs",
      title: "Email marketing questions",
      items: [
        sharedFaq.cost,
        {
          id: "bought-list",
          question: "Can you email a list I bought?",
          answer:
            "No. People on a bought list haven’t agreed to hear from you, which is a problem under NZ’s spam rules and a quick way to end up in junk folders. A small list of real customers will do more for you.",
        },
        {
          id: "no-list",
          question: "I don’t have a list yet. Is it too early?",
          answer:
            "It’s a good time to start. We can add a sign-up form to your website, ask new customers if they’d like to hear from you, and have the welcome email ready from the first person.",
        },
        {
          id: "write",
          question: "Do I have to write the emails?",
          answer:
            "No. I write the drafts from a short chat about your business, and you check them. If you like writing, I’ll set up the templates and you can take it from there.",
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
  "email-marketing": "Email marketing",
}
