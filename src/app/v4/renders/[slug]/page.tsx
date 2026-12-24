/**
 * /renders/[slug] — focused landing pages for search and ads (copy in
 * src/content/v4/render-landings.ts). Same sections as /renders, with the page's own hero,
 * "who it's for" points, featured pack and questions. The upload form is on every page so ad
 * clicks never need a second page load to start a job.
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { RendersExamples } from "@/components/v4/renders/examples"
import { RendersFaq } from "@/components/v4/renders/faq"
import { RendersFinalCta } from "@/components/v4/renders/final-cta"
import { RendersHero } from "@/components/v4/renders/hero"
import { GuideTable } from "@/components/v4/renders/guide-table"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import { RendersLandingPoints } from "@/components/v4/renders/landing-points"
import { RendersPacks } from "@/components/v4/renders/packs"
import { RendersReview } from "@/components/v4/renders/review"
import { RendersSteps } from "@/components/v4/renders/steps"
import { RendersUploadForm } from "@/components/v4/renders/upload-form"
import { JsonLd } from "@/components/seo/json-ld"
import { siteConfig } from "@/config/site"
import { getRenderLanding, renderLandingHref, renderLandings } from "@/content/v4/render-landings"
import { readyExamples, rendersFaq, rendersPacks, rendersRoute } from "@/content/v4/renders"
import { pageMeta } from "@/lib/v4/page-meta"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return renderLandings.map((l) => ({ slug: l.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = getRenderLanding(slug)
  if (!page) return {}
  const href = renderLandingHref(slug)
  const render = readyExamples().find((e) => e.id === page.pairId)?.after
  return pageMeta({
    ...page.seo,
    path: href,
    image: render && { url: render.src, alt: render.alt },
  })
}

const priceOf = (p: string) => Number(p.replace(/[^0-9]/g, ""))

export default async function V4RendersLandingPage({ params }: Props) {
  const { slug } = await params
  const page = getRenderLanding(slug)
  if (!page) notFound()
  const href = renderLandingHref(slug)
  const url = `${siteConfig.url}${href}`
  const faq = [...page.faq, ...rendersFaq.items]

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.linkLabel,
      serviceType: "Architectural visualisation",
      description: page.seo.description,
      url,
      provider: { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: siteConfig.url },
      areaServed: "Worldwide",
      offers: rendersPacks.packs.map((p) => ({
        "@type": "Offer",
        name: p.name,
        price: priceOf(p.price),
        priceCurrency: "NZD",
        description: p.includes.join(", "),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "AI renders", item: `${siteConfig.url}${rendersRoute}` },
        { "@type": "ListItem", position: 3, name: page.linkLabel, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
    },
  ]

  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <RendersHero copy={page.hero} pairId={page.pairId} />
      <RendersLandingPoints points={page.points} />
      <GuideTable
        id="guide"
        label={page.guide.label}
        title={page.guide.title}
        lead={page.guide.lead}
        columns={page.guide.columns}
        rows={page.guide.rows.map((r) => [r.name, r.body])}
      />
      <RendersExamples showPending={process.env.VERCEL_ENV !== "production"} />
      <RendersSteps />
      <RendersReview />
      <RendersPacks basePath={href} featured={page.featuredPack} />
      <RendersUploadForm />
      <RendersFaq extra={page.faq} />
      <RendersLandingLinks current={slug} />
      <RendersFinalCta />
    </>
  )
}
