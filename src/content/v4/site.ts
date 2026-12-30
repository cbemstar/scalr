/**
 * v4 (STORCK layout) — site-wide content: routes, brand, navigation, contact details, the
 * shared contact block and footer. Business facts come from the shared site config.
 *
 * Phase 2 adds pages under these routes; every shared component reads from here.
 */
import { siteConfig } from "@/config/site"
import { show3d } from "@/lib/v4/flags"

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
  interactive3d: "/renders/interactive-3d",
  homeConfigurator: "/renders/3d-home-configurator",
  renderCost: "/renders/cost",
  renderAccuracy: "/renders/ai-accuracy",
  renderBrief: "/renders/what-to-send",
  renderTerms: "/renders/terms",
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
  emailMarketing: "/email-marketing",
} as const

/** Listed only where interactive 3D is switched on (see lib/v4/flags.ts). */
const interactive3dLinks: NavLink[] = show3d ? [{ label: "Interactive 3D homes", href: v4Routes.interactive3d }] : []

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

/**
 * Primary navigation, the menu overlay, in two groups: what Scalr sells first, then every other
 * page. Karan wants all of them here, because people may not scroll as far as the footer.
 */
export const menuServices: NavLink[] = [
  { label: "Website design", href: v4Routes.webDesign },
  { label: "Google Ads", href: v4Routes.googleAds },
  { label: "Local SEO", href: v4Routes.seo },
  { label: "Renders", href: v4Routes.aiRenders },
  ...interactive3dLinks,
  { label: "Monthly support", href: v4Routes.monthlySupport },
]

export const menuPages: NavLink[] = [
  { label: "Work", href: v4Routes.work },
  { label: "Services", href: v4Routes.services },
  { label: "About", href: v4Routes.about },
  { label: "Blog", href: v4Routes.blog },
  { label: "Start here", href: v4Routes.start },
  { label: "Contact", href: v4Routes.contact },
  { label: "Home", href: v4Routes.home },
]

export const socialLinks: NavLink[] = [
  { label: "LinkedIn", href: siteConfig.social.linkedin, external: true },
  { label: "Instagram", href: siteConfig.social.instagram, external: true },
  { label: "Facebook", href: siteConfig.social.facebook, external: true },
]

/** The site's main button: header and first row of the menu. `short` is the header's phone label. */
export type MainCta = NavLink & { short: string }

const bookCta: MainCta = { label: "Book a free intro call", short: "Book a call", href: v4Contact.bookingLink }

/** Render pages without their own upload form: the button goes to the one on /renders. */
const RENDER_PAGES_WITHOUT_FORM: string[] = [
  v4Routes.interactive3d,
  v4Routes.homeConfigurator,
  v4Routes.renderCost,
  v4Routes.renderAccuracy,
  v4Routes.renderBrief,
  v4Routes.renderTerms,
]

/**
 * What the main button does on a page: book a call, except on the render pages (upload plans) and
 * on monthly support (the questionnaire, which asks about admin and AI). A client's private review
 * page keeps the call.
 */
export function mainCta(path: string): MainCta {
  if (path === v4Routes.monthlySupport) return { label: "Start here", short: "Start here", href: v4Routes.start }
  const onRenders = path === v4Routes.aiRenders || path.startsWith(`${v4Routes.aiRenders}/`)
  if (onRenders && !path.startsWith(`${v4Routes.aiRenders}/preview`)) {
    const page = RENDER_PAGES_WITHOUT_FORM.includes(path) ? v4Routes.aiRenders : path
    return { label: "Upload your plans", short: "Upload plans", href: `${page}#upload` }
  }
  return bookCta
}

/** Bordered rows under the menu links: the page's main button, then the call and email. */
export function menuRows(path: string): NavLink[] {
  const main = mainCta(path)
  return [main, ...(main.href === bookCta.href ? [] : [bookCta]), { label: "Email Karan", href: v4Contact.mailto }]
}

/** The contact block’s lead on the pages the Australian ads link to. */
const LEAD_AU_NZ =
  "Tell me what you need: a website that brings in work, Google Ads that pay their way, more calls from Google Maps or less admin. I’m based in Christchurch, take on work across Australia and New Zealand and reply within two business days."

/** Shared contact block (STORCK CTA) — on every page above the footer. */
export const contactBlock = {
  heading: "Let’s bring in more of the right enquiries",
  lead: "Tell me what you need: a website that brings in work, Google Ads that pay their way, more calls from Google Maps or less admin. I’m based in Christchurch, work NZ-wide and reply within two business days.",
  /** Pages whose visitors come from further away than NZ get their own lead. */
  leadByPath: {
    [v4Routes.aiRenders]: LEAD_AU_NZ,
    [v4Routes.interactive3d]: LEAD_AU_NZ,
  } as Partial<Record<string, string>>,
  start: { label: "Not sure what to ask? Start here", note: "6 short steps, about 4 minutes", href: v4Routes.start },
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
      phone: { label: "Phone", placeholder: "Optional" },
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

export const footer = {
  servicesTitle: "Services",
  services: [
    { label: "Website design", href: v4Routes.webDesign },
    { label: "Websites for tradies", href: v4Routes.tradies },
    { label: "Google Ads", href: v4Routes.googleAds },
    { label: "Local SEO", href: v4Routes.seo },
    { label: "Email marketing", href: v4Routes.emailMarketing },
    { label: "AI renders", href: v4Routes.aiRenders },
    ...interactive3dLinks,
    { label: "Monthly support", href: v4Routes.monthlySupport },
  ] satisfies NavLink[],
  navTitle: "Scalr",
  nav: [
    { label: "Work", href: v4Routes.work },
    { label: "About", href: v4Routes.about },
    { label: "Blog", href: v4Routes.blog },
    { label: "Contact", href: v4Routes.contact },
    { label: "Start here", href: v4Routes.start },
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
    src: "/v4/karan.jpg",
    alt: "Karan, founder of Scalr",
    width: 460,
    height: 460,
  } satisfies ImageAsset,
} as const
