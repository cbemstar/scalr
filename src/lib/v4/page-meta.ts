import type { Metadata } from "next"

import { siteConfig } from "@/config/site"

type PageMeta = {
  /** The whole <title>, brand included. Aim for 60 characters or fewer. */
  title: string
  /** Aim for 160 characters or fewer. */
  description: string
  /** Public path, e.g. `/seo-christchurch`. */
  path: string
  /** Shared-link image; defaults to the Scalr cover. */
  image?: { url: string; alt?: string; width?: number; height?: number }
}

/**
 * Title, description, canonical and shared-link details for one page. Without its own
 * `openGraph`, a page inherits the root layout's, so a shared link to it showed the home page's
 * title and address. Twitter/X cards are filled from the same values.
 */
export function pageMeta({ title, description, path, image }: PageMeta): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title,
      description,
      url: path,
      images: [image ?? { url: "/social/scalr-share.jpg", alt: siteConfig.name, width: 1200, height: 630 }],
    },
  }
}
