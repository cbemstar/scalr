/**
 * schema.org builders for the v3 landing pages (ProfessionalService, Service, FAQPage,
 * BreadcrumbList). Business facts come from the shared site config.
 */
import type { Metadata } from "next"

import type { PageSeo } from "@/content/v3/ai-consulting"
import type { FaqItem } from "@/content/v3/faq"
import type { Link } from "@/content/v3/site"
import { siteConfig } from "@/config/site"

const CONTEXT = "https://schema.org"

export const absoluteUrl = (path: string) => new URL(path, siteConfig.url).toString()

/** Stable id so Service.provider can reference the business node. */
export const businessId = `${siteConfig.url}/#business`

export const areaServed = [
  { "@type": "City", name: "Christchurch" },
  { "@type": "AdministrativeArea", name: "Canterbury" },
  { "@type": "Country", name: "New Zealand" },
]

export function professionalServiceSchema(opts: { description: string; knowsAbout: string[] }) {
  return {
    "@context": CONTEXT,
    "@type": "ProfessionalService",
    "@id": businessId,
    name: siteConfig.name,
    url: siteConfig.url,
    description: opts.description,
    email: siteConfig.contact.email,
    telephone: siteConfig.contact.phone,
    founder: { "@type": "Person", name: "Karan", jobTitle: "Founder" },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Christchurch",
      addressRegion: "Canterbury",
      addressCountry: "NZ",
    },
    areaServed,
    knowsAbout: opts.knowsAbout,
    sameAs: Object.values(siteConfig.social),
  }
}

export function serviceSchema(opts: {
  name: string
  serviceType: string
  description: string
  path: string
  offers: { name: string; description: string }[]
}) {
  return {
    "@context": CONTEXT,
    "@type": "Service",
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: { "@id": businessId },
    areaServed,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: opts.name,
      itemListElement: opts.offers.map((o) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: o.name, description: o.description },
      })),
    },
  }
}

export function faqPageSchema(items: FaqItem[]) {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }
}

export function breadcrumbSchema(crumbs: Link[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.href),
    })),
  }
}

/** Page metadata: absolute title (the v3 layout's string title drops the root template), canonical, OG. */
export function landingMetadata(seo: PageSeo): Metadata {
  const image = { url: "/social/scalr-facebook-cover.png", alt: seo.title }
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: seo.path },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      url: seo.path,
      title: seo.title,
      description: seo.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [image.url],
    },
  }
}
