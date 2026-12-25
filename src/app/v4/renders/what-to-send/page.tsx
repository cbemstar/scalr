/**
 * /renders/what-to-send — the files each kind of render needs, with a brief builder. Copy lives in
 * src/content/v4/render-brief.ts; the fact-check is in docs/seo/fact-checks/render-what-to-send.md.
 */
import { JsonLd } from "@/components/seo/json-ld"
import { Button } from "@/components/v4/button"
import { PageHeader } from "@/components/v4/page-header"
import { BriefBuilder } from "@/components/v4/renders/brief-builder"
import { GuideByline, GuideFaq, GuidePoints } from "@/components/v4/renders/guide-parts"
import { GuideTable } from "@/components/v4/renders/guide-table"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import {
  BRIEF_UPDATED,
  BRIEF_UPDATED_ISO,
  briefFaq,
  briefFiles,
  briefMistakes,
  briefPage,
  briefRoute,
  briefTable,
} from "@/content/v4/render-brief"
import { rendersRoute } from "@/content/v4/renders"
import { guideJsonLd } from "@/lib/v4/guide-json-ld"
import { pageMeta } from "@/lib/v4/page-meta"

const picture = {
  src: "/v4/render-examples/packs/single-v2.webp",
  alt: "Renders of a new brick and weatherboard home beside the elevation drawing they came from",
}

export const metadata = pageMeta({ ...briefPage.seo, path: briefRoute, image: { url: picture.src, alt: picture.alt } })

const jsonLd = guideJsonLd({
  path: briefRoute,
  title: briefPage.title,
  description: briefPage.seo.description,
  crumb: briefPage.linkLabel,
  updatedIso: BRIEF_UPDATED_ISO,
  image: picture.src,
  faq: briefFaq,
  citations: [],
})

export default function RenderBriefPage() {
  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <PageHeader
        label={briefPage.label}
        title={briefPage.title}
        lead={briefPage.lead}
        aside={<GuideByline updated={BRIEF_UPDATED} updatedIso={BRIEF_UPDATED_ISO} />}
      >
        <div className="sk-rise flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <Button href="#brief" label="Build your brief" className="w-full min-[480px]:w-fit" />
          <Button href={`${rendersRoute}#upload`} label="Upload your plans" variant="light" className="w-full ring-1 ring-sk-ink/15 ring-inset min-[480px]:w-fit" />
        </div>
      </PageHeader>
      <BriefBuilder />
      <GuideTable
        id="files"
        label={briefTable.label}
        title={briefTable.title}
        lead={briefTable.lead}
        columns={briefTable.columns}
        rows={briefFiles.map((f) => [f.name, f.sets, f.without])}
      />
      <GuidePoints id="mistakes" {...briefMistakes} />
      <GuideFaq items={briefFaq} />
      <RendersLandingLinks current={briefRoute} />
    </>
  )
}
