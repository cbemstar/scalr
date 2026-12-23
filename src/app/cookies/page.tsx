import type { Metadata } from "next"
import Link from "next/link"
import { CookieSettings } from "@/components/cookies/cookie-settings"
import { LegalPageShell } from "@/components/layout/legal-page-shell"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `How ${siteConfig.name} uses cookies and similar technologies.`,
  alternates: { canonical: `${siteConfig.url}/cookies` },
}

function Code({ children }: { children: string }) {
  return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">{children}</code>
}

export default function CookiesPage() {
  const updated = siteConfig.legalLastUpdated

  return (
    <LegalPageShell
      title="Cookie Policy"
      lead={`Last updated ${updated}. What ${siteConfig.name} keeps in your browser, and how to turn it off.`}
    >
      <p>
        For how we use personal data more broadly, see our{" "}
        <Link href={siteConfig.legal.privacy}>Privacy Policy</Link>.
      </p>

      <h2 id="choice" className="scroll-mt-28">Your choice</h2>
      <CookieSettings />

      <h2>Only if you say yes</h2>
      <p>None of these load, and none of them hear from your browser, until you say yes.</p>
      <ul>
        <li>
          <strong>Google Analytics:</strong> counts visits and shows which pages and ads bring enquiries. It sets{" "}
          <Code>_ga</Code> and <Code>_ga_</Code> followed by an ID, for up to two years. We load it alongside Google Tag
          Manager, which manages tags like this one. See{" "}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            how Google uses this information
          </a>
          .
        </li>
        <li>
          <strong>PostHog:</strong> shows us how people use the pages, so we can improve them. It keeps an ID in a cookie
          and in <Code>localStorage</Code>, both starting with <Code>ph_</Code>, for up to a year. See{" "}
          <a href="https://posthog.com/privacy" rel="noopener noreferrer">
            PostHog&apos;s privacy policy
          </a>
          .
        </li>
        <li>
          <strong>Meta&apos;s pixel:</strong> tells us when a Facebook or Instagram ad leads to an enquiry or an order. It
          sets <Code>_fbp</Code>, an ID for your browser, and <Code>_fbc</Code>, an ID for the ad click that brought you
          here, for up to 90 days. Meta may also read or set its own cookies on facebook.com. See what Meta receives in
          our <Link href={`${siteConfig.legal.privacy}#meta-ads`}>Privacy Policy</Link>.
        </li>
      </ul>

      <h2>Always on, so the site works</h2>
      <ul>
        <li>
          <strong>Your cookie choice:</strong> kept in <Code>localStorage</Code> for a year, so we don&apos;t ask on every
          page.
        </li>
        <li>
          <strong>Theme preference:</strong> the light/dark toggle may store your choice in <Code>localStorage</Code>.
        </li>
        <li>
          <strong>Spam protection:</strong> our forms use Vercel BotID and, where enabled, Cloudflare Turnstile, which may
          set a short-lived cookie or use browser storage to check you&apos;re a person. See{" "}
          <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer">
            Cloudflare&apos;s privacy policy
          </a>
          .
        </li>
        <li>
          <strong>Project brief draft:</strong> if you start a project brief, your browser may save it in{" "}
          <Code>localStorage</Code> so you can pick it up again on the same device. We don&apos;t receive it until you
          submit.
        </li>
      </ul>
      <p>You can also clear or block cookies in your browser settings. Blocking them all may stop our forms working.</p>

      <h2>Updates</h2>
      <p>
        If we add new tools that use cookies, we will update this page and the last-updated date.
      </p>
    </LegalPageShell>
  )
}
