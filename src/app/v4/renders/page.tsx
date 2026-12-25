/**
 * /renders — done-for-you AI architectural renders for builders and developers. Copy lives in
 * src/content/v4/renders.ts; the upload and review flow is described in docs/renders/SETUP.md.
 */
import type { Metadata } from "next"

import { RendersExamples } from "@/components/v4/renders/examples"
import { RendersGallery } from "@/components/v4/renders/gallery"
import { RendersFaq } from "@/components/v4/renders/faq"
import { RendersFinalCta } from "@/components/v4/renders/final-cta"
import { RendersHero } from "@/components/v4/renders/hero"
import { RendersInteractive } from "@/components/v4/renders/interactive-3d"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import { RendersPacks } from "@/components/v4/renders/packs"
import { RendersReview } from "@/components/v4/renders/review"
import { RendersSteps } from "@/components/v4/renders/steps"
import { RendersUploadForm } from "@/components/v4/renders/upload-form"
import { JsonLd } from "@/components/seo/json-ld"
import { siteConfig } from "@/config/site"
import { rendersInteractive } from "@/content/v4/interactive-3d"
import { rendersFaq, rendersPacks, rendersRoute, rendersSeo } from "@/content/v4/renders"
import { show3d } from "@/lib/v4/flags"

export const metadata: Metadata = {
  title: { absolute: rendersSeo.title },
  description: rendersSeo.description,
  alternates: { canonical: rendersRoute },
  openGraph: {
    title: rendersSeo.title,
    description: rendersSeo.description,
    url: rendersRoute,
    images: [{ url: "/v4/render-examples/example-inside-out-angle.webp", width: 1800, height: 1012 }],
  },
}

/** Content still being decided shows on preview deployments, never on the live site. */
const isPreview = process.env.VERCEL_ENV !== "production"

const priceOf = (p: string) => Number(p.replace(/[^0-9]/g, ""))

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI architectural renders",
    serviceType: "Architectural visualisation",
    description: rendersSeo.description,
    url: `${siteConfig.url}${rendersRoute}`,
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
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [...(show3d ? [rendersInteractive.faq] : []), ...rendersFaq.items].map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  },
]

export default function V4RendersPage() {
  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <RendersHero />
      {/* Pending example pairs show on preview deployments only. */}
      <RendersExamples showPending={isPreview} />
      {show3d ? <RendersInteractive /> : null}
      <RendersGallery showPending={isPreview} />
      <RendersSteps />
      <RendersReview />
      <RendersPacks showInteractive={show3d} />
      <RendersUploadForm />
      <RendersFaq extra={show3d ? [rendersInteractive.faq] : []} />
      <RendersLandingLinks />
      <RendersFinalCta />
    </>
  )
}
