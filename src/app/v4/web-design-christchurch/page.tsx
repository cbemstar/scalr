/** /web-design-christchurch: local service page. Copy in src/content/v4/service-pages.ts, layout in components/v4/service-page.tsx. */
import type { Metadata } from "next"

import { ServicePage } from "@/components/v4/service-page"
import { servicePages } from "@/content/v4/service-pages"

const page = servicePages["web-design-christchurch"]

export const metadata: Metadata = {
  title: { absolute: `${page.meta.title} | Scalr` },
  description: page.meta.description,
  alternates: { canonical: page.path },
}

export default function WebDesignChristchurchPage() {
  return <ServicePage page={page} />
}
