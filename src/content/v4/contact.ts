/**
 * /v4/contact copy (STORCK Contact). The form fields themselves are shared with the contact
 * block (site.ts → contactBlock.form); the budget field is replaced by “What do you need help
 * with?” — no budget or pricing anywhere.
 */
import { v4Contact } from "./site"

export const contactPage = {
  meta: {
    title: "Contact Scalr — book a free intro call",
    description:
      "Ask about a website, Google Ads or local SEO. Email karan@scalr.co.nz or call +64 28 851 30071. Based in Christchurch, working NZ-wide and beyond.",
  },
  intro: {
    label: "Get in touch",
    /** Revealed word by word. */
    title: "Need more enquiries? Tell me what you need.",
  },
  /** STORCK “Work for us? / hiring@…”. */
  email: { eyebrow: "Prefer email?", label: v4Contact.email, href: v4Contact.mailto },
  giant: "Let’s talk",
  panel: {
    eyebrow: "Prefer to call?",
    phone: { label: v4Contact.phone, href: v4Contact.tel },
    details: [
      { label: "Location", value: "Based in Christchurch, working remotely" },
      { label: "Replies", value: "Within two business days" },
    ],
    nzbn: { label: `NZBN ${v4Contact.nzbn}`, href: v4Contact.nzbnUrl },
    linkedin: { label: "LinkedIn", href: v4Contact.linkedin },
  },
  formTitle: "Send me a message",
} as const
