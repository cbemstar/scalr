import type { Metadata } from "next"

import { ContactHero } from "@/components/v3/contact/hero"
import { StudioBanner } from "@/components/v3/contact/studio-banner"
import { Faq } from "@/components/v3/home/faq"
import { contactMeta } from "@/content/v3/contact"
import { v3Routes } from "@/content/v3/site"

// robots (noindex) is inherited from the v3 layout.
export const metadata: Metadata = {
  title: contactMeta.title,
  description: contactMeta.description,
  alternates: { canonical: v3Routes.contact },
}

export default function V3ContactPage() {
  return (
    <>
      <ContactHero />
      <StudioBanner />
      <Faq />
    </>
  )
}
