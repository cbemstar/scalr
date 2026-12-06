/**
 * Articles — Luxina template entries kept as placeholders.
 * TODO: replace with real Scalr articles (AI, Webflow, Google Ads, email) before launch.
 */
import { v3Routes } from "./site"
import type { ImageAsset } from "./home"

export type Article = {
  slug: string
  title: string
  category: string
  /** ISO date (yyyy-mm-dd). */
  date: string
  href: string
  image: ImageAsset
  placeholder: boolean
}

const article = (
  slug: string,
  title: string,
  category: string,
  date: string,
  file: string,
  width: number,
  height: number,
  alt: string
): Article => ({
  slug,
  title,
  category,
  date,
  href: `${v3Routes.articles}/${slug}`,
  image: { src: `/v3/${file}`, alt, width, height },
  placeholder: true,
})

export const articles: Article[] = [
  // TODO: replace with real Scalr article
  article("the-power-of-a-cohesive-visual-identity", "The Power of a Cohesive Visual Identity", "Brand Design", "2025-02-12", "articles-featured-cohesive-identity.jpg", 1199, 799, "Orange ball resting on a pale block against a green wall"),
  // TODO: replace with real Scalr article
  article("why-design-needs-direction", "Why Design Needs Direction", "Brand Strategy", "2025-01-27", "articlespage-why-design-needs-direction.jpg", 1200, 673, ""),
  // TODO: replace with real Scalr article
  article("rebranding-without-losing-your-soul", "Rebranding Without Losing Your Soul", "Rebranding", "2025-03-03", "articlespage-rebranding.jpg", 1200, 800, ""),
  // TODO: replace with real Scalr article
  article("building-a-brand-that-connects-emotionally", "Building a Brand That Connects Emotionally", "Brand Storytelling", "2025-04-08", "articlespage-building-brand.jpg", 1200, 1200, ""),
  // TODO: replace with real Scalr article
  article("what-makes-a-logo-timeless", "What Makes a Logo Timeless?", "Logo Design", "2025-02-21", "articlespage-logo-timeless.jpg", 1200, 1200, ""),
  // TODO: replace with real Scalr article
  article("how-brand-guidelines-save-time", "How Brand Guidelines Save Time", "Brand Systems", "2025-03-04", "articlespage-brand-guidelines.jpg", 1200, 904, ""),
]

/** Home: one large featured card + a 2×2 grid of text cards. */
export const featuredArticle = articles[0]
export const homeArticleList = articles.slice(1, 5)

/** “12 Feb 2025” (NZ format). */
export function formatArticleDate(iso: string): string {
  return new Intl.DateTimeFormat("en-NZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`))
}
