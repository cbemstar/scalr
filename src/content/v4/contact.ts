/**
 * /v4/contact copy (STORCK Contact). The form fields themselves are shared with the contact
 * block (site.ts → contactBlock.form); the budget field is replaced by “What do you need help
 * with?” — no budget or pricing anywhere.
 */
import { v4Contact } from "./site"

export const contactPage = {
  meta: {
    title: "Contact Scalr — book a free AI audit call",
    description:
      "Email karan@scalr.co.nz or call +64 28 851 30071. Based in Christchurch, working with small businesses across New Zealand.",
  },
  intro: {
    label: "Get in touch",
    /** Revealed word by word. */
    title: "Got a job that eats your week? Let’s turn it into time back.",
  },
  /** STORCK “Work for us? / hiring@…”. */
  email: { eyebrow: "Prefer email?", label: v4Contact.email, href: v4Contact.mailto },
  giant: "Let’s Talk",
  panel: {
    eyebrow: "Book an intro call",
    phone: { label: v4Contact.phone, href: v4Contact.tel },
    details: [
      { label: "Location", value: "Christchurch, New Zealand — working NZ-wide" },
      { label: "Replies", value: "Within one New Zealand business day" },
    ],
    nzbn: { label: `NZBN ${v4Contact.nzbn}`, href: v4Contact.nzbnUrl },
    linkedin: { label: "LinkedIn", href: v4Contact.linkedin },
  },
  formTitle: "Tell us where the time goes",
} as const
