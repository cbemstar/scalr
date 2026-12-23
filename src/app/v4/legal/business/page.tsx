import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/v4/legal-page"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = {
  title: { absolute: `Business information | ${siteConfig.name}` },
  description: `NZBN and registration details for ${siteConfig.name} — New Zealand business you can verify.`,
  alternates: { canonical: siteConfig.legal.business },
}

export default function BusinessDetailsPage() {
  const { business } = siteConfig
  const trading = [...business.tradingNames].join(" · ")

  return (
    <LegalPage
      title="Business information"
      lead={`${siteConfig.name} is operated by a New Zealand registered business. Details below match the public NZBN record — useful for invoices, procurement, and peace of mind.`}
    >
      <p>
        This page summarises what is already on the{" "}
        <a
          href="https://www.nzbn.govt.nz/"
          target="_blank"
          rel="noopener noreferrer"
        >
          New Zealand Business Number
        </a>{" "}
        (NZBN) register. We do not publish a residential or service street address here; use the
        NZBN listing or contact us directly if you need a formal address for contracts.
      </p>

      <h2>Register details</h2>
      <dl className="mb-4 flex flex-col divide-y divide-sk-line border-y border-sk-line">
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">NZBN</dt>
          <dd className="min-w-0">
            <a
              href={business.nzbnPublicUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {business.nzbn}
            </a>
            <span className="sk-small ml-2 text-sk-muted">(verify on NZBN)</span>
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">NZBN status</dt>
          <dd>{business.entityStatus}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">Structure</dt>
          <dd>{business.structure}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">On the register since</dt>
          <dd>{business.registeredYear}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">Trading names</dt>
          <dd>{trading}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">Industry (NZBN)</dt>
          <dd className="min-w-0">{business.industry}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-3 min-[810px]:flex-row min-[810px]:gap-6">
          <dt className="shrink-0 text-sk-muted min-[810px]:w-[220px]">Trading area</dt>
          <dd>{business.tradingArea}</dd>
        </div>
      </dl>

      <h2>Contact</h2>
      <p>
        For project work, use the details on our{" "}
        <Link href="/contact">contact page</Link>{" "}
        — <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a> and{" "}
        <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}>{siteConfig.contact.phone}</a>.
      </p>

      <p className="sk-small text-sk-muted">
        NZBN is administered by the New Zealand government. Crown copyright applies to the
        register; we do not claim ownership of NZBN data.
      </p>
    </LegalPage>
  )
}
