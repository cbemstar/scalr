/**
 * /renders/ai-accuracy — whether AI renders are accurate enough to sell off the plan, what gets
 * checked, and the rules in Australia and NZ. Copy and sources live in
 * src/content/v4/render-accuracy.ts; the fact-check is in docs/seo/fact-checks/render-ai-accuracy.md.
 */
import { JsonLd } from "@/components/seo/json-ld"
import { Button } from "@/components/v4/button"
import { CheckCircle } from "@/components/v4/icons"
import { PageHeader } from "@/components/v4/page-header"
import { GuideByline, GuideFaq, GuidePicture, GuidePoints } from "@/components/v4/renders/guide-parts"
import { GuideTable } from "@/components/v4/renders/guide-table"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import { SectionIntro } from "@/components/v4/section-intro"
import {
  ACCURACY_UPDATED,
  ACCURACY_UPDATED_ISO,
  accuracyChecks,
  accuracyFaq,
  accuracyLimits,
  accuracyList,
  accuracyPage,
  accuracyRoute,
  accuracyRules,
} from "@/content/v4/render-accuracy"
import { rendersRoute } from "@/content/v4/renders"
import { guideJsonLd } from "@/lib/v4/guide-json-ld"
import { pageMeta } from "@/lib/v4/page-meta"

const picture = {
  src: "/v4/render-examples/how-it-works/send-get.webp",
  alt: "A pencil elevation of a two-storey home beside a photoreal render of the same home, with matching windows, garage and roofline",
}

export const metadata = pageMeta({ ...accuracyPage.seo, path: accuracyRoute, image: { url: picture.src, alt: picture.alt } })

const jsonLd = guideJsonLd({
  path: accuracyRoute,
  title: accuracyPage.title,
  description: accuracyPage.seo.description,
  crumb: accuracyPage.linkLabel,
  updatedIso: ACCURACY_UPDATED_ISO,
  image: picture.src,
  faq: accuracyFaq,
  citations: accuracyRules.items.map((i) => ({ name: i.source.label, url: i.source.href })),
})

export default function RenderAccuracyPage() {
  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <PageHeader
        label={accuracyPage.label}
        title={accuracyPage.title}
        lead={accuracyPage.lead}
        aside={<GuideByline updated={ACCURACY_UPDATED} updatedIso={ACCURACY_UPDATED_ISO} />}
      >
        <div className="sk-rise flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <Button href={`${rendersRoute}#examples`} label="Compare drawing and render" className="w-full min-[480px]:w-fit" />
          <Button href={`${rendersRoute}#upload`} label="Upload your plans" variant="light" className="w-full ring-1 ring-sk-ink/15 ring-inset min-[480px]:w-fit" />
        </div>
      </PageHeader>
      <GuidePicture {...picture} whole caption="A drawing and the render made from it. Made by Scalr from a sample drawing." />

      <GuideTable
        id="checks"
        label={accuracyChecks.label}
        title={accuracyChecks.title}
        lead={accuracyChecks.lead}
        columns={accuracyChecks.columns}
        rows={accuracyChecks.rows.map((r) => [r.a, r.b])}
      >
        <p className="sk-body max-w-[820px] text-sk-muted">{accuracyChecks.after}</p>
      </GuideTable>

      <GuidePoints id="rules" {...accuracyRules} />

      <section aria-labelledby="checklist-title" className="sk-container sk-section">
        <SectionIntro label={accuracyList.label} title={accuracyList.title} titleId="checklist-title">
          <ul className="flex flex-col gap-4">
            {accuracyList.items.map((item) => (
              <li key={item} className="sk-body-l flex items-start gap-3">
                <CheckCircle className="mt-1 size-5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SectionIntro>
      </section>

      <GuidePoints id="limits" {...accuracyLimits} />
      <GuideFaq items={accuracyFaq} />
      <RendersLandingLinks current={accuracyRoute} />
    </>
  )
}
