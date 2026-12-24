/**
 * /renders/cost — published render prices in Australia and NZ beside Scalr's packs. Figures and
 * sources live in src/content/v4/render-cost.ts; the fact-check is in
 * docs/seo/fact-checks/render-cost.md.
 */
import { JsonLd } from "@/components/seo/json-ld"
import { CostHero, CostRows, PackBand, PriceTable, SourceList } from "@/components/v4/renders/cost-parts"
import { GuideFaq } from "@/components/v4/renders/guide-parts"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import { costDrivers, costFaq, costPage, costQuestions, costRoute, costSources, READ_ON_ISO } from "@/content/v4/render-cost"
import { guideJsonLd } from "@/lib/v4/guide-json-ld"
import { pageMeta } from "@/lib/v4/page-meta"

const picture = {
  src: "/v4/render-examples/example-street-render.webp",
  alt: "Street-level render of four townhouses in grey brick and dark vertical cladding, finished and landscaped",
}

export const metadata = pageMeta({ ...costPage.seo, path: costRoute, image: { url: picture.src, alt: picture.alt, width: 1800, height: 1012 } })

const jsonLd = guideJsonLd({
  path: costRoute,
  title: costPage.title,
  description: costPage.seo.description,
  crumb: costPage.linkLabel,
  updatedIso: READ_ON_ISO,
  image: picture.src,
  faq: costFaq,
  citations: costSources.map((s) => ({ name: `${s.name}, published prices`, url: s.url })),
})

export default function RenderCostPage() {
  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <CostHero />
      <PriceTable />
      <PackBand />
      <CostRows id="drivers" label={costDrivers.label} title={costDrivers.title} rows={costDrivers.items} />
      <CostRows id="questions" label={costQuestions.label} title={costQuestions.title} rows={costQuestions.rows} />
      <GuideFaq items={costFaq} />
      <SourceList />
      <RendersLandingLinks current={costRoute} />
    </>
  )
}
