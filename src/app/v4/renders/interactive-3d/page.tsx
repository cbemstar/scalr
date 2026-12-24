/**
 * /renders/interactive-3d — 3D homes that buyers can change, for builders and developers. Copy is in
 * src/content/v4/interactive-3d.ts and the sample homes in src/content/v4/homes-3d.ts. The page
 * doesn't exist where interactive 3D is switched off (see src/lib/v4/flags.ts).
 */
import Link from "next/link"
import { notFound } from "next/navigation"

import { JsonLd } from "@/components/seo/json-ld"
import { Button } from "@/components/v4/button"
import { PageHeader } from "@/components/v4/page-header"
import { GuideFaq, GuidePoints } from "@/components/v4/renders/guide-parts"
import { RealStreet } from "@/components/v4/renders/interactive-3d/real-street"
import { HomeStudio } from "@/components/v4/renders/interactive-3d/studio"
import { RendersLandingLinks } from "@/components/v4/renders/landing-links"
import { RendersPacks } from "@/components/v4/renders/packs"
import { SectionIntro } from "@/components/v4/section-intro"
import { siteConfig } from "@/config/site"
import { homeDesigns } from "@/content/v4/homes-3d"
import { interactive3d as c, packs3d, pricesAreProposed } from "@/content/v4/interactive-3d"
import { rendersRoute } from "@/content/v4/renders"
import { v4Routes } from "@/content/v4/site"
import { show3d } from "@/lib/v4/flags"
import { pageMeta } from "@/lib/v4/page-meta"

const route = v4Routes.interactive3d

export const metadata = pageMeta({
  ...c.meta,
  path: route,
  image: {
    url: "/v4/render-examples/interactive/posters/look-cedar.webp",
    alt: "3D model of a two-storey home in pale brick and cedar",
    width: 1920,
    height: 1080,
  },
})

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Interactive 3D homes",
    serviceType: "Architectural visualisation",
    description: c.meta.description,
    url: `${siteConfig.url}${route}`,
    provider: { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: siteConfig.url },
    // Prices stay out of search results until they're final.
    ...(pricesAreProposed
      ? {}
      : {
          offers: packs3d["3d"].map((p) => ({
            "@type": "Offer",
            name: p.name,
            price: Number(p.price.replace(/[^0-9]/g, "")),
            priceCurrency: "NZD",
            description: p.features.join(", "),
          })),
        }),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "AI renders", item: `${siteConfig.url}${rendersRoute}` },
      { "@type": "ListItem", position: 3, name: "Interactive 3D homes", item: `${siteConfig.url}${route}` },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  },
]

export default function Interactive3dPage() {
  if (!show3d) notFound()
  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <PageHeader label={c.hero.label} title={c.hero.title} lead={c.hero.lead} className="min-[1200px]:pb-16">
        <div className="sk-rise flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <Button href="#interactive" label={c.hero.primary} className="w-full min-[480px]:w-fit" />
          <Button href="#packs" label={c.hero.secondary} variant="light" className="w-full ring-1 ring-sk-ink/15 ring-inset min-[480px]:w-fit" />
        </div>
      </PageHeader>

      <section id="interactive" aria-label={c.studio.title} className="sk-container scroll-mt-24">
        <HomeStudio />
        <div className="mt-4 flex flex-col gap-2 px-2 min-[1024px]:flex-row min-[1024px]:justify-between min-[1024px]:gap-10">
          <p className="sk-body max-w-[760px] text-sk-muted">{homeDesigns[0].note}</p>
          <Link href={c.studio.alone.href} target="_blank" className="sk-body shrink-0 underline underline-offset-4 hover:text-sk-muted">
            {c.studio.alone.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </Link>
        </div>
      </section>

      <GuidePoints id="offer" {...c.offer} />
      <RealStreet />

      <section aria-labelledby="steps-3d-title" className="sk-container sk-section">
        <SectionIntro label={c.steps.label} title={c.steps.title} titleId="steps-3d-title" />
        <ol className="mt-12 grid gap-x-6 gap-y-10 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-4">
          {c.steps.items.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-3 border-t border-sk-ink pt-5">
              <span className="sk-label text-sk-muted">{i + 1}</span>
              <h3 className="sk-h5">{step.title}</h3>
              <p className="sk-body-l text-sk-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 rounded-sk-large bg-sk-surface p-6 min-[810px]:p-8">
          <h3 className="sk-h5">{c.limits.title}</h3>
          <p className="sk-body-l mt-3 max-w-[80ch] text-sk-muted">{c.limits.body}</p>
        </div>
      </section>

      <RendersPacks showInteractive startWith="3d" basePath={rendersRoute} />
      <GuideFaq items={c.faq} />
      <RendersLandingLinks current={route} />
    </>
  )
}
