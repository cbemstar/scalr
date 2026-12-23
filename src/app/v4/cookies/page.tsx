import type { Metadata } from "next"
import Link from "next/link"

import { CookieSettings } from "@/components/cookies/cookie-settings"
import { LegalPage } from "@/components/v4/legal-page"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: { absolute: `Cookie policy | ${siteConfig.name}` },
  description: `How ${siteConfig.name} uses cookies, and how to change your choice.`,
  alternates: { canonical: siteConfig.legal.cookies },
}

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie policy" lead="What cookies do on this site, and how to change your mind.">
      <h2 id="choice">Your choice</h2>
      <CookieSettings />

      <h2>Essential</h2>
      <p>
        These keep the site working, so they&apos;re always on. They remember your cookie choice and your chat while you
        browse, protect our forms from spam, keep clients signed in to their private pages, and note which ad or link
        brought you to a render order.
      </p>

      <h2>Analytics</h2>
      <p>
        These show us which pages people use and how they found us. They only run if you accept, and last up to two
        years. We use{" "}
        <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
          Google Analytics
        </a>{" "}
        and{" "}
        <a href="https://posthog.com/privacy" rel="noopener noreferrer">
          PostHog
        </a>
        .
      </p>

      <h2>Advertising</h2>
      <p>
        These tell us which ads lead to an enquiry or an order. They only run if you accept, and last up to 90 days. We
        use{" "}
        <a href="https://www.facebook.com/privacy/policy/" rel="noopener noreferrer">
          Meta
        </a>
        , which runs Facebook and Instagram. Our{" "}
        <Link href={`${siteConfig.legal.privacy}#meta-ads`}>privacy policy</Link> says what it receives.
      </p>

      <h2>In your browser</h2>
      <p>
        You can also clear or block cookies in your browser settings. Blocking them all may stop our forms working. If we
        add a new kind of cookie, we&apos;ll update this page.
      </p>
    </LegalPage>
  )
}
