/**
 * v3 Contact page copy (Luxina “Contact” layout, Scalr content). NZ English.
 * Scalr is a sole trader: no street address on-site — city + service area only.
 */
import type { ImageAsset } from "./home"
import { v3Contact, type ButtonLink } from "./site"

export const contactMeta = {
  title: "Contact Scalr — AI consulting, Webflow & Google Ads in Christchurch",
  description:
    "Talk to Karan at Scalr about AI automation, a Webflow site, Google Ads or email marketing. On-site across Christchurch and Canterbury, remote across New Zealand.",
} as const

export const contactHero = {
  title: "Get in touch",
  lead: "Tell me where your week goes. I’ll come back to you with a few practical next steps — whether that’s AI, your website, ads or email.",
  primary: {
    label: "Call Karan",
    href: `tel:${v3Contact.phone.replace(/\s+/g, "")}`,
    variant: "primary",
  } satisfies ButtonLink,
  secondary: { label: "Email us", href: v3Contact.mailto, variant: "secondary" } satisfies ButtonLink,
} as const

export type ContactTopic = { value: string; label: string }

export const contactForm = {
  label: "Contact form",
  fields: {
    name: { label: "Name", placeholder: "Jane Smith", required: "Please tell us your name." },
    email: {
      label: "Email",
      placeholder: "you@yourbusiness.co.nz",
      required: "Please enter your email address.",
      invalid: "That email doesn’t look right — check for typos.",
    },
    business: { label: "Business name", placeholder: "Smith & Co (optional)" },
    topic: {
      label: "What can we help with?",
      placeholder: "Choose one",
      required: "Please choose what you’d like help with.",
    },
    message: {
      label: "Message",
      placeholder: "A few lines about your business and what’s eating your time",
      required: "Please add a short message.",
    },
  },
  topics: [
    { value: "ai", label: "AI consulting & automation" },
    { value: "webflow", label: "Webflow site" },
    { value: "google-ads", label: "Google Ads" },
    { value: "email", label: "Email marketing" },
    { value: "not-sure", label: "Not sure yet" },
  ] satisfies ContactTopic[],
  submit: "Send message",
  /** Subject line of the pre-filled email (until the form posts to a real endpoint). */
  mailSubject: "Website enquiry",
  errorSummary: "Please fix the highlighted fields.",
  success: {
    title: "Nearly there — check your email app",
    body: "We’ve opened a pre-filled email to Karan. Press send and he’ll be in touch. Nothing opened? Email or call directly:",
    reset: "Send another message",
  },
} as const

export const contactStudio = {
  title: "Scalr — Christchurch, New Zealand",
  lines: ["On-site visits across", "Christchurch & Canterbury", "Remote across New Zealand"],
  image: {
    // TODO: replace with a real Christchurch / Scalr photo (Luxina template image).
    src: "/v3/contactpage-studio.png",
    alt: "",
    width: 1200,
    height: 673,
  } satisfies ImageAsset,
  imagePlaceholder: true,
} as const

export const contactDetails = v3Contact
