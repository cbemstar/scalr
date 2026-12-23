/**
 * v4 (STORCK layout) — site-wide content: routes, brand, navigation, contact details, the
 * shared contact block and footer. Business facts come from the shared site config.
 *
 * Phase 2 adds pages under these routes; every shared component reads from here.
 */
import { siteConfig } from "@/config/site"

export type NavLink = {
  label: string
  href: string
  /** Opens in a new tab (external profiles, sources). */
  external?: boolean
}

export type ImageAsset = {
  src: string
  alt: string
  width: number
  height: number
}

export type Source = { name: string; year: number; url: string }

export const v4Routes = {
  home: "/",
  monthlySupport: "/monthly-support",
  aiRenders: "/renders",
  work: "/work",
  services: "/#services",
  strengths: "/#strengths",
  about: "/about",
  blog: "/blog",
  contact: "/contact",
  start: "/start",
  nzStats: "/nz-small-business-statistics",
  webDesign: "/web-design-christchurch",
  seo: "/seo-christchurch",
  googleAds: "/google-ads-christchurch",
  tradies: "/websites-for-tradies",
} as const

export const workHref = (slug: string) => `${v4Routes.work}/${slug}`
export const blogHref = (slug: string) => `${v4Routes.blog}/${slug}`

export const v4Brand = {
  name: siteConfig.name,
  href: v4Routes.home,
} as const

export const v4Contact = {
  email: "karan@scalr.co.nz",
  mailto: "mailto:karan@scalr.co.nz",
  phone: "+64 28 851 30071",
  tel: "tel:+642885130071",
  location: "Christchurch, New Zealand",
  nzbn: "9429051448363",
  nzbnUrl: "https://www.nzbn.govt.nz/mynzbn/nzbndetails/9429051448363",
  linkedin: siteConfig.social.linkedin,
  /** Google Calendar appointment-schedule link. Empty = no booking calendar shown. */
  /** Short public booking link for "Book a call" buttons (opens Google's booking page). */
  bookingLink: "https://calendar.app.google/3A5A69R758LvCzzB8",
  booking: "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2j7bC7QpisH-RVgPZSDTb-xDwMEBWLp0eeuk90SMx7cvK1SMYSJq2P4hTuenSjeEO9mEUeW1Y2" as string,
} as const

/** Primary navigation — the menu overlay. */
export const menuLinks: NavLink[] = [
  { label: "Home", href: v4Routes.home },
  { label: "Start here", href: v4Routes.start },
  { label: "Monthly support", href: v4Routes.monthlySupport },
  { label: "AI renders", href: v4Routes.aiRenders },
  { label: "Work", href: v4Routes.work },
  { label: "Services", href: v4Routes.services },
  { label: "About", href: v4Routes.about },
  { label: "Blog", href: v4Routes.blog },
  { label: "Contact", href: v4Routes.contact },
]

/** Bordered rows under the menu links (STORCK: “Join the Team” / “Contact Us”). */
export const menuRows: NavLink[] = [
  { label: "Start here: find your first wins", href: v4Routes.start },
  { label: "Book a free intro call", href: v4Contact.bookingLink },
  { label: "Email Karan", href: v4Contact.mailto },
]

export const socialLinks: NavLink[] = [
  { label: "LinkedIn", href: siteConfig.social.linkedin, external: true },
  { label: "Instagram", href: siteConfig.social.instagram, external: true },
  { label: "Facebook", href: siteConfig.social.facebook, external: true },
]

/** Header CTA (STORCK “Let’s talk”). */
export const headerCta: NavLink = { label: "Start here", href: v4Routes.start }

/** Shared contact block (STORCK CTA) — on every page above the footer. */
export const contactBlock = {
  heading: "Let’s bring in more of the right enquiries",
  lead: "Tell me what you need: a website that brings in work, Google Ads that pay their way, more calls from Google Maps or less admin. I’m based in Christchurch, work NZ-wide and reply within two business days.",
  start: { label: "Not sure what to ask? Start here", note: "6 quick questions, about 4 minutes", href: v4Routes.start },
  points: [
    { icon: "key", label: "Remote, by video call" },
    { icon: "target", label: "Scope agreed up front" },
    { icon: "heart", label: "Plain English, no jargon" },
    { icon: "hash", label: "You own every account" },
  ],
  background: {
    src: "/v4/visuals/contact.png",
    alt: "",
    width: 2000,
    height: 1200,
  } satisfies ImageAsset,
  form: {
    title: "Ready to start?",
    fields: {
      name: { label: "Your name", placeholder: "Jane Smith", required: "Please tell me your name." },
      email: {
        label: "Email",
        placeholder: "hello@business.co.nz",
        required: "Please add your email so I can reply.",
        invalid: "That email doesn’t look right — check for typos.",
      },
      business: { label: "Business name", placeholder: "Optional" },
      topic: {
        label: "What do you need help with?",
        placeholder: "Choose one",
        required: "Please choose what you need help with.",
        options: ["Website", "Google Ads", "Local SEO", "Renders", "Monthly support", "AI for admin", "Email marketing", "Not sure yet"],
      },
      message: {
        label: "Message",
        placeholder: "What does your business do, and what would you like help with?",
        required: "Please add a short message.",
      },
    },
    submit: "Send message",
    sending: "Sending…",
    sent: {
      title: "Thanks — message sent.",
      body: "It’s in my inbox. I reply within two business days, usually sooner.",
    },
    success: {
      title: "Almost there.",
      body: "Tap below to send your message from your email app — it’s already filled in. I reply within two business days.",
      emailLabel: "Send it by email",
      reset: "Write another message",
    },
    errorSummary: "Please fix the highlighted fields.",
  },
} as const

export type ContactTopic = (typeof contactBlock)["form"]["fields"]["topic"]["options"][number]

/** The topic the contact form starts on, so a visitor on a service page has one less thing to pick. */
export function topicForPath(path: string): ContactTopic | "" {
  if (path === v4Routes.webDesign || path === v4Routes.tradies) return "Website"
  if (path === v4Routes.googleAds) return "Google Ads"
  if (path === v4Routes.seo) return "Local SEO"
  if (path === v4Routes.monthlySupport) return "Monthly support"
  if (path === v4Routes.aiRenders || path.startsWith(`${v4Routes.aiRenders}/`)) return "Renders"
  return ""
}

export const footer = {
  navTitle: "Navigation",
  nav: [
    { label: "Start here", href: v4Routes.start },
    { label: "Monthly support", href: v4Routes.monthlySupport },
    { label: "AI renders", href: v4Routes.aiRenders },
    { label: "Work", href: v4Routes.work },
    { label: "Services", href: v4Routes.services },
    { label: "About", href: v4Routes.about },
    { label: "Blog", href: v4Routes.blog },
    { label: "NZ business stats", href: v4Routes.nzStats },
    { label: "Contact", href: v4Routes.contact },
  ] satisfies NavLink[],
  servicesTitle: "Services",
  services: [
    { label: "Website design Christchurch", href: v4Routes.webDesign },
    { label: "Websites for tradies", href: v4Routes.tradies },
    { label: "Google Ads Christchurch", href: v4Routes.googleAds },
    { label: "Local SEO Christchurch", href: v4Routes.seo },
  ] satisfies NavLink[],
  socialTitle: "Social",
  copyright: `© ${new Date().getFullYear()} Scalr. All rights reserved.`,
  nzbnLabel: "NZBN",
} as const

/** LinkedIn trust card (src/components/v4/linkedin-card.tsx): home, about, monthly support. */
export const linkedinCard = {
  eyebrow: "Who you’ll work with",
  name: "Karan — Founder, Scalr",
  facts: ["8+ years in digital marketing", "5 recommendations on LinkedIn"],
  location: "Based in Christchurch, working remotely",
  cta: { label: "View my LinkedIn profile", href: siteConfig.social.linkedin, external: true } satisfies NavLink,
  /** Footnote link under testimonial quotes. */
  readLink: { label: "Read them on LinkedIn", href: siteConfig.social.linkedin, external: true } satisfies NavLink,
  image: {
    src: "/v3/brand/karan.jpg",
    alt: "Karan, founder of Scalr",
    width: 460,
    height: 460,
  } satisfies ImageAsset,
} as const
