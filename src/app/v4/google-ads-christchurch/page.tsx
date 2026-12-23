/** /google-ads-christchurch: local service page. Copy in src/content/v4/service-pages.ts, layout in components/v4/service-page.tsx. */
import type { Metadata } from "next"

import { ServicePage } from "@/components/v4/service-page"
import { servicePages } from "@/content/v4/service-pages"
import { pageMeta } from "@/lib/v4/page-meta"

const page = servicePages["google-ads-christchurch"]

export const metadata: Metadata = pageMeta({ ...page.meta, path: page.path })

export default function GoogleAdsChristchurchPage() {
  return <ServicePage page={page} />
}
