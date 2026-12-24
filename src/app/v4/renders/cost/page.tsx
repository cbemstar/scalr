/**
 * /renders/cost — published render prices in Australia and NZ beside Scalr's packs. Figures and
 * sources live in src/content/v4/render-cost.ts; the fact-check is in
 * docs/seo/fact-checks/render-cost.md.
 */
import Link from "next/link"

import { JsonLd } from "@/components/seo/json-ld"
import { Button } from "@/components/v4/button"
import { PageHeader } from "@/components/v4/page-header"
import { GuideByline, GuideFaq, GuidePicture, GuidePoints } from "@/components/v4/renders/guide-parts"
import { GuideTable } from "@/components/v4/renders/guide-table"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import { SectionIntro } from "@/components/v4/section-intro"
import {
  costDrivers,
  costFaq,
  costPacks,
  costPage,
  costQuestions,
  costRanges,
  costRangesIntro,
  costRoute,
  costSources,
  READ_ON,
  READ_ON_ISO,
} from "@/content/v4/render-cost"
import { rendersRoute } from "@/content/v4/renders"
import { v4Routes } from "@/content/v4/site"
import { show3d } from "@/lib/v4/flags"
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
      <PageHeader
        label={costPage.label}
        title={costPage.title}
        lead={costPage.lead}
        aside={<GuideByline updated={READ_ON} updatedIso={READ_ON_ISO} />}
      >
        <div className="sk-rise flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <Button href={`${rendersRoute}#upload`} label="Upload your plans" className="w-full min-[480px]:w-fit" />
          <Button href="#scalr-prices" label="See Scalr's packs" variant="light" className="w-full ring-1 ring-sk-ink/15 ring-inset min-[480px]:w-fit" />
        </div>
      </PageHeader>
      <GuidePicture {...picture} caption="Made by Scalr from a sample drawing of four townhouses." />

      <GuideTable
        id="published-prices"
        label={costRangesIntro.label}
        title={costRangesIntro.title}
        lead={costRangesIntro.lead}
        columns={costRangesIntro.columns}
        rows={costRanges.map((r) => [
          r.note ? (
            <>
              {r.item}
              <span className="sk-small mt-1 block text-sk-muted">{r.note}</span>
            </>
          ) : (
            r.item
          ),
          r.au,
          r.nz,
        ])}
      >
        <p className="sk-body text-sk-muted">
          Each figure is a published starting price, not a quote.{" "}
          <a href="#sources" className="underline underline-offset-4 hover:text-sk-ink">
            See the eight price lists
          </a>
        </p>
      </GuideTable>

      <GuideTable
        id="scalr-prices"
        label={costPacks.label}
        title={costPacks.title}
        lead={costPacks.lead}
        columns={costPacks.columns}
        rows={costPacks.rows.map((r) => [r.name, r.price, r.get, r.per])}
      >
        {show3d ? (
          <p className="sk-body text-sk-muted">
            These packs are stills, video and floor plans. A 3D home that buyers can change themselves is priced separately.{" "}
            <Link href={`${v4Routes.interactive3d}#packs`} className="underline underline-offset-4 hover:text-sk-ink">
              See interactive 3D
            </Link>
          </p>
        ) : null}
      </GuideTable>

      <GuidePoints id="drivers" {...costDrivers} />

      <GuideTable
        id="questions"
        label={costQuestions.label}
        title={costQuestions.title}
        columns={costQuestions.columns}
        rows={costQuestions.rows.map((r) => [r.q, r.a])}
      />

      <GuideFaq items={costFaq} />

      <section id="sources" aria-labelledby="sources-title" className="sk-container sk-section scroll-mt-24">
        <SectionIntro
          label="Sources"
          title="The price lists behind the table"
          lead={`Read on ${READ_ON}. They set their own prices and can change them at any time.`}
          titleId="sources-title"
        >
          <ul className="mt-4 flex flex-col">
            {costSources.map((s) => (
              <li key={s.url} className="flex flex-col gap-2 border-t border-sk-line py-6 last:pb-0">
                <p className="sk-h6">
                  <a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="underline decoration-1 underline-offset-4">
                    {s.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <span className="text-sk-muted">, {s.place}</span>
                </p>
                <p className="sk-body max-w-[68ch] text-sk-muted">{s.prices}</p>
              </li>
            ))}
          </ul>
        </SectionIntro>
      </section>

      <RendersLandingLinks current={costRoute} />
    </>
  )
}
