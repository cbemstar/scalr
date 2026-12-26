import type { MetadataRoute } from "next"
import { siteConfig } from "@/config/site"
import { getV4Article, getV4ArticleSlugs } from "@/content/v4/articles"
import { projects } from "@/content/v4/projects"
import { renderLandingHref, renderLandings } from "@/content/v4/render-landings"
import { UPDATED_ISO as nzStatsUpdated } from "@/content/v4/nz-stats"
import { ACCURACY_UPDATED_ISO } from "@/content/v4/render-accuracy"
import { BRIEF_UPDATED_ISO } from "@/content/v4/render-brief"
import { READ_ON_ISO } from "@/content/v4/render-cost"
import { blogHref, v4Routes } from "@/content/v4/site"
import { show3d, showConfigurator } from "@/lib/v4/flags"

// Re-checked hourly so articles that go live on their date are listed.
export const revalidate = 3600

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url
  const articleSlugs = getV4ArticleSlugs()
  const routes: {
    path: string
    changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"]
    priority: number
    /** A real last-changed date, where the page keeps one. */
    lastModified?: string
  }[] = [
    { path: v4Routes.home, changeFrequency: "weekly", priority: 1 },
    { path: v4Routes.monthlySupport, changeFrequency: "monthly", priority: 0.9 },
    { path: v4Routes.aiRenders, changeFrequency: "monthly", priority: 0.9 },
    ...(show3d ? [{ path: v4Routes.interactive3d, changeFrequency: "monthly" as const, priority: 0.9 }] : []),
    ...(showConfigurator ? [{ path: v4Routes.homeConfigurator, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    ...renderLandings.map((l) => ({ path: renderLandingHref(l.slug), changeFrequency: "monthly" as const, priority: 0.8 })),
    { path: v4Routes.renderCost, changeFrequency: "monthly", priority: 0.8, lastModified: READ_ON_ISO },
    { path: v4Routes.renderAccuracy, changeFrequency: "monthly", priority: 0.7, lastModified: ACCURACY_UPDATED_ISO },
    { path: v4Routes.renderBrief, changeFrequency: "monthly", priority: 0.7, lastModified: BRIEF_UPDATED_ISO },
    { path: v4Routes.webDesign, changeFrequency: "monthly", priority: 0.9 },
    { path: v4Routes.tradies, changeFrequency: "monthly", priority: 0.8 },
    { path: v4Routes.googleAds, changeFrequency: "monthly", priority: 0.8 },
    { path: v4Routes.seo, changeFrequency: "monthly", priority: 0.8 },
    { path: v4Routes.emailMarketing, changeFrequency: "monthly", priority: 0.8 },
    { path: v4Routes.work, changeFrequency: "monthly", priority: 0.8 },
    { path: v4Routes.about, changeFrequency: "monthly", priority: 0.7 },
    // The blog index is listed only once at least one article is published.
    ...(articleSlugs.length > 0 ? [{ path: v4Routes.blog, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    { path: v4Routes.contact, changeFrequency: "yearly", priority: 0.6 },
    { path: v4Routes.start, changeFrequency: "monthly", priority: 0.7 },
    { path: v4Routes.nzStats, changeFrequency: "monthly", priority: 0.7, lastModified: nzStatsUpdated },
    ...articleSlugs.map((slug) => ({
      path: blogHref(slug),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: getV4Article(slug)?.updated,
    })),
    ...projects.map((p) => ({ path: p.href, changeFrequency: "yearly" as const, priority: 0.5 })),
    { path: "/privacy", changeFrequency: "yearly", priority: 0.5 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.5 },
    { path: "/cookies", changeFrequency: "yearly", priority: 0.5 },
    { path: "/security", changeFrequency: "yearly", priority: 0.5 },
    { path: "/legal/business", changeFrequency: "yearly", priority: 0.45 },
  ]

  return routes.map(({ path, changeFrequency, priority, lastModified }) => ({
    url: `${base}${path}`,
    // Google only trusts lastmod when it is accurate, so pages without a real date leave it out.
    ...(lastModified && { lastModified: new Date(lastModified) }),
    changeFrequency,
    priority,
  }))
}
