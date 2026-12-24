import { siteConfig } from "@/config/site"
import { rendersRoute } from "@/content/v4/renders"
import { v4Routes } from "@/content/v4/site"

type Guide = {
  path: string
  title: string
  description: string
  crumb: string
  updatedIso: string
  image: string
  faq: readonly { q: string; a: string }[]
  citations: { name: string; url: string }[]
}

/** Article, breadcrumb and FAQ data for a render guide, tied to the site's Organization by @id. */
export function guideJsonLd(g: Guide) {
  const abs = (path: string) => `${siteConfig.url}${path}`
  const url = abs(g.path)
  const org = { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name, url: siteConfig.url }
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: g.title,
      description: g.description,
      image: abs(g.image),
      datePublished: g.updatedIso,
      dateModified: g.updatedIso,
      inLanguage: "en-NZ",
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: { "@type": "Person", name: "Karan", jobTitle: "Founder", worksFor: { "@id": org["@id"] }, url: abs(v4Routes.about) },
      publisher: org,
      citation: g.citations.map((c) => ({ "@type": "CreativeWork", name: c.name, url: c.url })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "AI renders", item: abs(rendersRoute) },
        { "@type": "ListItem", position: 3, name: g.crumb, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: g.faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
    },
  ]
}
