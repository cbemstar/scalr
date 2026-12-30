/**
 * /renders/3d-home-configurator — the pull-apart home for builders of granny flats, cabins and modular
 * homes, sold monthly. Copy and prices are in src/content/v4/home-configurator.ts. The page doesn't
 * exist where it's switched off (HOME_CONFIGURATOR_LIVE in next.config.ts).
 */
import Image from "next/image"
import { notFound } from "next/navigation"

import { JsonLd } from "@/components/seo/json-ld"
import { Button } from "@/components/v4/button"
import { PageHeader } from "@/components/v4/page-header"
import { GuideFaq } from "@/components/v4/renders/guide-parts"
import { ConfiguratorDemo } from "@/components/v4/renders/home-configurator/demo"
import { ConfiguratorEnquiry } from "@/components/v4/renders/home-configurator/enquiry"
import { ConfiguratorPrice } from "@/components/v4/renders/home-configurator/price"
import { SectionIntro } from "@/components/v4/section-intro"
import { siteConfig } from "@/config/site"
import { homeConfigurator as c } from "@/content/v4/home-configurator"
import { rendersRoute } from "@/content/v4/renders"
import { v4Routes } from "@/content/v4/site"
import { showConfigurator, showExplore } from "@/lib/v4/flags"
import { pageMeta } from "@/lib/v4/page-meta"

const route = v4Routes.homeConfigurator

export const metadata = pageMeta({
  ...c.meta,
  path: route,
  image: {
    url: "/v4/render-examples/interactive/posters/pull-apart.webp",
    alt: "3D model of a small cedar home with its roof, walls and frame pulled apart",
    width: 1200,
    height: 630,
  },
})

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "3D home configurator for small-home builders",
    serviceType: "Architectural visualisation",
    description: c.meta.description,
    url: `${siteConfig.url}${route}`,
    provider: { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: siteConfig.url },
    offers: {
      "@type": "Offer",
      name: c.price.monthly.name,
      priceSpecification: { "@type": "UnitPriceSpecification", price: c.price.monthly.amount, priceCurrency: "NZD", unitCode: "MON" },
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "AI renders", item: `${siteConfig.url}${rendersRoute}` },
      { "@type": "ListItem", position: 3, name: c.linkLabel, item: `${siteConfig.url}${route}` },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  },
]

export default function HomeConfiguratorPage() {
  if (!showConfigurator) notFound()
  return (
    <>
      {jsonLd.map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <PageHeader label={c.hero.label} title={c.hero.title} lead={c.hero.lead} className="min-[1200px]:pb-16">
        <div className="sk-rise flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <Button href="#contact" label={c.hero.primary} className="w-full min-[480px]:w-fit" />
          <Button href="#price" label={c.hero.secondary} variant="light" className="w-full ring-1 ring-sk-ink/15 ring-inset min-[480px]:w-fit" />
        </div>
      </PageHeader>

      <ConfiguratorDemo />

      {showExplore ? (
        <section aria-labelledby="walk-title" className="sk-container sk-section">
          <SectionIntro label={c.walk.label} title={c.walk.title} lead={c.walk.lead} titleId="walk-title">
            <Button href="/3d/explore" label={c.walk.button} className="mt-2 w-full min-[480px]:w-fit" />
          </SectionIntro>
          <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-sk-image bg-sk-surface min-[810px]:aspect-[16/9] min-[1000px]:rounded-sk-hero">
            <Image src={c.walk.picture} alt={c.walk.pictureAlt} fill sizes="(min-width: 1440px) 1408px, 100vw" className="object-cover" />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="configurator-steps-title" className="sk-container sk-section">
        <SectionIntro label={c.steps.label} title={c.steps.title} titleId="configurator-steps-title" />
        <ol className="mt-12 grid gap-x-6 gap-y-10 min-[810px]:grid-cols-3 min-[1200px]:mt-16">
          {c.steps.items.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-3 border-t border-sk-ink pt-5">
              <span className="sk-label text-sk-muted">{i + 1}</span>
              <h3 className="sk-h5">{step.title}</h3>
              <p className="sk-body-l text-sk-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <ConfiguratorPrice />
      <GuideFaq items={c.faq} />
      <ConfiguratorEnquiry />
    </>
  )
}
