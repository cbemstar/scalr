/**
 * /v4/contact — STORCK Contact: word-by-word h1, email, giant “Let’s Talk”, details + form.
 * The layout's shared contact block is hidden on this route (see HideOn in the v4 layout).
 */
import type { Metadata } from "next"

import { ContactIntro } from "@/components/v4/contact/contact-intro"
import { ContactPanel } from "@/components/v4/contact/contact-panel"
import { contactPage } from "@/content/v4/contact"
import { v4Routes } from "@/content/v4/site"
import { pageMeta } from "@/lib/v4/page-meta"

export const metadata: Metadata = pageMeta({ ...contactPage.meta, path: v4Routes.contact })

export default function V4ContactPage() {
  return (
    <>
      <ContactIntro />
      <ContactPanel />
    </>
  )
}
