/**
 * /v4/contact — STORCK Contact: word-by-word h1, email, giant “Let’s Talk”, details + form.
 * The layout's shared contact block is hidden on this route (see HideOn in the v4 layout).
 */
import type { Metadata } from "next"

import { ContactIntro } from "@/components/v4/contact/contact-intro"
import { ContactPanel } from "@/components/v4/contact/contact-panel"
import { contactPage } from "@/content/v4/contact"
import { v4Routes } from "@/content/v4/site"

export const metadata: Metadata = {
  title: contactPage.meta.title,
  description: contactPage.meta.description,
  alternates: { canonical: v4Routes.contact },
}

export default function V4ContactPage() {
  return (
    <>
      <ContactIntro />
      <ContactPanel />
    </>
  )
}
