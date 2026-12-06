import type { Metadata } from "next"

import { DetailHero } from "@/components/v3/local/detail-hero"
import { FaqSection } from "@/components/v3/local/faq-section"
import { Included } from "@/components/v3/local/included"
import { JsonLd } from "@/components/v3/local/json-ld"
import { Process } from "@/components/v3/local/process"
import {
  breadcrumbSchema,
  faqPageSchema,
  landingMetadata,
  professionalServiceSchema,
  serviceSchema,
} from "@/components/v3/local/schema"
import { WhyWebflow } from "@/components/v3/local/why-webflow"
import {
  webBreadcrumbs,
  webDesignSeo,
  webFaq,
  webHero,
  webIncluded,
} from "@/content/v3/web-design-christchurch"

export const metadata: Metadata = landingMetadata(webDesignSeo)

const structuredData = [
  professionalServiceSchema({
    description: webDesignSeo.description,
    knowsAbout: ["Website design", "Webflow", "Local SEO", "Google Ads", "Email marketing", "AI consulting"],
  }),
  serviceSchema({
    name: "Website design in Christchurch",
    serviceType: "Website design",
    description: webHero.lead,
    path: webDesignSeo.path,
    offers: webIncluded.items.map((i) => ({ name: i.title, description: i.summary })),
  }),
  faqPageSchema(webFaq.items),
  breadcrumbSchema(webBreadcrumbs),
]

export default function WebDesignChristchurchPage() {
  return (
    <>
      {structuredData.map((data) => (
        <JsonLd key={String(data["@type"])} data={data} />
      ))}
      <DetailHero content={webHero} />
      <WhyWebflow />
      <Included />
      <Process />
      <FaqSection content={webFaq} />
    </>
  )
}
