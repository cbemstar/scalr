import type { Metadata } from "next"

import { LocalBanner } from "@/components/v3/ai-consulting/local-banner"
import { Offer } from "@/components/v3/ai-consulting/offer"
import { Problem } from "@/components/v3/ai-consulting/problem"
import { Responsible } from "@/components/v3/ai-consulting/responsible"
import { UseCases } from "@/components/v3/ai-consulting/use-cases"
import { DetailHero } from "@/components/v3/local/detail-hero"
import { FaqSection } from "@/components/v3/local/faq-section"
import { JsonLd } from "@/components/v3/local/json-ld"
import {
  breadcrumbSchema,
  faqPageSchema,
  landingMetadata,
  professionalServiceSchema,
  serviceSchema,
} from "@/components/v3/local/schema"
import {
  aiBreadcrumbs,
  aiConsultingSeo,
  aiFaq,
  aiHero,
  aiOffer,
} from "@/content/v3/ai-consulting"

export const metadata: Metadata = landingMetadata(aiConsultingSeo)

const structuredData = [
  professionalServiceSchema({
    description: aiConsultingSeo.description,
    knowsAbout: [
      "AI consulting",
      "Business process automation",
      "Claude",
      "ChatGPT",
      "Microsoft Copilot",
      "Model Context Protocol",
      "Zapier",
      "Make",
      "n8n",
      "Webflow",
      "Google Ads",
      "Email marketing",
    ],
  }),
  serviceSchema({
    name: "AI consulting for small businesses",
    serviceType: "AI consulting",
    description: aiHero.lead,
    path: aiConsultingSeo.path,
    offers: aiOffer.steps.map((s) => ({ name: s.title, description: s.summary })),
  }),
  faqPageSchema(aiFaq.items),
  breadcrumbSchema(aiBreadcrumbs),
]

export default function AiConsultingPage() {
  return (
    <>
      {structuredData.map((data) => (
        <JsonLd key={String(data["@type"])} data={data} />
      ))}
      <DetailHero content={aiHero} />
      <Problem />
      <Offer />
      <UseCases />
      <Responsible />
      <LocalBanner />
      <FaqSection content={aiFaq} />
    </>
  )
}
