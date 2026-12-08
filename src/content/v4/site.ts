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
  home: "/v4",
  engine: "/v4/engine",
  work: "/v4/work",
  services: "/v4#services",
  about: "/v4/about",
  blog: "/v4/blog",
  contact: "/v4/contact",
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
} as const

/** Primary navigation — the menu overlay. */
export const menuLinks: NavLink[] = [
  { label: "Home", href: v4Routes.home },
  { label: "Scalr Engine", href: v4Routes.engine },
  { label: "Work", href: v4Routes.work },
  { label: "Services", href: v4Routes.services },
  { label: "About", href: v4Routes.about },
  { label: "Blog", href: v4Routes.blog },
  { label: "Contact", href: v4Routes.contact },
]

/** Bordered rows under the menu links (STORCK: “Join the Team” / “Contact Us”). */
export const menuRows: NavLink[] = [
  { label: "Book a free AI audit call", href: v4Routes.contact },
  { label: "Email Karan", href: v4Contact.mailto },
]

export const socialLinks: NavLink[] = [
  { label: "LinkedIn", href: siteConfig.social.linkedin, external: true },
  { label: "Instagram", href: siteConfig.social.instagram, external: true },
  { label: "Facebook", href: siteConfig.social.facebook, external: true },
]

/** Header CTA (STORCK “Let’s talk”). */
export const headerCta: NavLink = { label: "Let’s talk", href: v4Routes.contact }

/** Shared contact block (STORCK CTA) — on every page above the footer. */
export const contactBlock = {
  heading: "Let’s make your week easier to run",
  lead: "Tell us where the time goes — AI, your website, ads or email. We’ll reply within one New Zealand business day.",
  points: [
    { icon: "key", label: "Founder-led, no handoffs" },
    { icon: "target", label: "Audit first, then build" },
    { icon: "heart", label: "Plain English, no jargon" },
    { icon: "hash", label: "You own every account" },
  ],
  background: {
    src: "/v3/brand/banner-navy-week.jpg",
    alt: "",
    width: 2000,
    height: 1200,
  } satisfies ImageAsset,
  form: {
    title: "Ready to start?",
    fields: {
      name: { label: "Your name", placeholder: "Jane Smith", required: "Please tell us your name." },
      email: {
        label: "Email",
        placeholder: "hello@business.co.nz",
        required: "Please add your email so we can reply.",
        invalid: "That email doesn’t look right — check for typos.",
      },
      business: { label: "Business name", placeholder: "Optional" },
      topic: {
        label: "What do you need help with?",
        placeholder: "Choose one",
        required: "Please choose what you need help with.",
        options: ["Scalr Engine (monthly)", "AI Time Audit", "AI consulting", "Webflow website", "Google Ads", "Email marketing", "Not sure yet"],
      },
      message: {
        label: "Message",
        placeholder: "Where does your week go? What would you like to fix first?",
        required: "Please add a short message.",
      },
    },
    submit: "Send message",
    success: {
      title: "Thanks — message noted.",
      body: "This preview form doesn’t send anything yet. To reach Karan today, email or call — he replies within one New Zealand business day.",
      emailLabel: "Send it by email",
      reset: "Write another message",
    },
    errorSummary: "Please fix the highlighted fields.",
  },
} as const

export const footer = {
  navTitle: "Navigation",
  nav: [
    { label: "Scalr Engine", href: v4Routes.engine },
    { label: "Work", href: v4Routes.work },
    { label: "Services", href: v4Routes.services },
    { label: "About", href: v4Routes.about },
    { label: "Blog", href: v4Routes.blog },
    { label: "Contact", href: v4Routes.contact },
  ] satisfies NavLink[],
  socialTitle: "Social",
  copyright: `© ${new Date().getFullYear()} Scalr. All rights reserved.`,
  nzbnLabel: "NZBN",
} as const
