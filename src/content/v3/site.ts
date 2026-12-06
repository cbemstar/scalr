/**
 * v3 (Luxina layout) — site-wide content: brand, menu, footer, closing CTA.
 * Business facts (email, socials, NZBN) come from the shared site config so they live in one place.
 */
import { siteConfig } from "@/config/site"

export type Link = {
  label: string
  href: string
  /** Opens in a new tab (external profiles, sources). */
  external?: boolean
}

export type ButtonLink = Link & { variant?: "primary" | "secondary" }

export const v3Routes = {
  home: "/v3",
  projects: "/v3/projects",
  articles: "/v3/article",
  about: "/v3/about",
  contact: "/v3/contact",
  aiConsulting: "/v3/ai-consulting",
} as const

const mailto = `mailto:${siteConfig.contact.email}`

export const v3Brand = {
  name: siteConfig.name,
  href: v3Routes.home,
  /** Short line under the footer logo. */
  tagline: "Practical AI and marketing for New Zealand small businesses",
} as const

/** Primary navigation — shown in the Menu overlay and the footer. */
export const menuLinks: Link[] = [
  { label: "Projects", href: v3Routes.projects },
  { label: "Articles", href: v3Routes.articles },
  { label: "About", href: v3Routes.about },
  { label: "Contact", href: v3Routes.contact },
  { label: "AI consulting", href: v3Routes.aiConsulting },
]

export const socialLinks: Link[] = [
  { label: "LinkedIn", href: siteConfig.social.linkedin, external: true },
  { label: "Instagram", href: siteConfig.social.instagram, external: true },
  { label: "Facebook", href: siteConfig.social.facebook, external: true },
]

/** Small links pinned to the bottom of the Menu overlay. */
export const menuSecondaryLinks: Link[] = [
  { label: siteConfig.contact.email, href: mailto },
  ...socialLinks,
]

export const primaryCta: ButtonLink = {
  label: "Book a free AI audit call",
  href: v3Routes.contact,
  variant: "primary",
}

export const v3Contact = {
  email: siteConfig.contact.email,
  mailto,
  phone: siteConfig.contact.phone,
  location: siteConfig.contact.location,
} as const

/** Closing CTA block at the top of the footer (all pages). */
export const footerCta = {
  heading: "Let’s make your business easier to run and easier to find.",
  lead: "Book a free 30-minute call. We’ll look at where your week goes and show you what’s worth automating first.",
  primary: primaryCta,
  secondary: { label: "Email us", href: mailto, variant: "secondary" } satisfies ButtonLink,
} as const

export const footer = {
  newsletter: {
    title: "Field notes",
    body: "Practical AI and marketing ideas for small businesses — only when they’re worth your time.",
    inputLabel: "Email address",
    placeholder: "name@email.com",
    submit: "Subscribe",
    success: "Thanks — we’ll be in touch.",
  },
  columns: [
    { title: "Navigation", links: menuLinks },
    {
      title: "Services",
      links: [
        { label: "AI consulting", href: v3Routes.aiConsulting },
        { label: "Web design Christchurch", href: "/v3/web-design-christchurch" },
      ] satisfies Link[] as Link[],
    },
    { title: "Socials", links: socialLinks },
  ],
  copyright: `© ${siteConfig.name} ${new Date().getFullYear()}. All rights reserved.`,
  credits: [
    { prefix: "Based in", value: "Christchurch, NZ" },
    {
      prefix: "NZBN",
      value: siteConfig.business.nzbn,
      href: siteConfig.business.nzbnPublicUrl,
    },
  ],
} as const
