import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/v4/legal-page"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: { absolute: `Security | ${siteConfig.name}` },
  description: `Security practices and reporting for ${siteConfig.name}.`,
  alternates: { canonical: siteConfig.legal.security },
}

export default function SecurityPage() {
  return (
    <LegalPage
      title="Security"
      lead={`We take reasonable steps to protect this site, our tooling, and client data.`}
    >
      <h2>How we protect data</h2>
      <ul>
        <li>
          <strong>Transport:</strong> this site is served over HTTPS (TLS) so traffic between your
          browser and our host is encrypted in transit.
        </li>
        <li>
          <strong>Hosting:</strong> the public site runs on modern managed infrastructure with
          access controls and automated patches appropriate to a marketing brochure site.
        </li>
        <li>
          <strong>Forms:</strong> everything you send is checked on the server and screened for
          automated spam, then emailed to us and saved in private storage. The keys these
          services use are kept out of the site&apos;s code.
        </li>
        <li>
          <strong>Access:</strong> administrative access to analytics, email, and project tools
          is limited to people who need it.
        </li>
      </ul>

      <h2>What this is not</h2>
      <p>
        This page is a high-level overview, not an audit report or guarantee. It does not cover
        security of third-party platforms you choose for your own site (for example your
        registrar, Webflow account, or payment processor).
      </p>

      <h2>Reporting a vulnerability</h2>
      <p>
        If you believe you have found a security issue affecting{" "}
        <Link href="/">{siteConfig.url.replace(/^https?:\/\//, "")}</Link> or our public
        infrastructure, please email{" "}
        <a href={`mailto:${siteConfig.contact.email}?subject=Security%20report`}>
          {siteConfig.contact.email}
        </a>{" "}
        with enough detail to reproduce the issue. We read good-faith reports and aim to respond
        within a few business days. Please do not publicly disclose until we have had a chance
        to investigate.
      </p>
      <p>
        A <code>security.txt</code>{" "}
        file is published at{" "}
        <a href="/.well-known/security.txt">/.well-known/security.txt</a> for automated discovery.
      </p>

      <h2>Related</h2>
      <p>
        <Link href={siteConfig.legal.privacy}>Privacy Policy</Link> ·{" "}
        <Link href={siteConfig.legal.cookies}>Cookie Policy</Link> ·{" "}
        <Link href={siteConfig.legal.terms}>Terms of service</Link> ·{" "}
        <Link href={siteConfig.legal.business}>Business information</Link>
      </p>
    </LegalPage>
  )
}
