/**
 * Articles — card data for the home page and /v3/article.
 *
 * Real articles are markdown files in `content/articles/` (loaded by `src/lib/v3/articles.ts`,
 * server-only). The six Luxina template articles stay as `placeholder: true` entries: they fill
 * the 2-column grid while there are fewer than six real articles, keep their sample detail
 * pages (noindex, no structured data), and drop out automatically as real articles are added.
 */
import { getPublishedArticles, toArticleCard } from "@/lib/v3/articles"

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

/** Luxina template articles (placeholders). */
export const templateArticles: Article[] = [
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

/** Sample body shown on every template article page (from the Luxina reference). */
export const templateArticleBody: { heading: string; body: string }[] = [
  {
    heading: "Consistency Builds Trust",
    body: "When your brand looks and feels the same across every touchpoint, it builds familiarity—and familiarity builds trust. Consistency signals reliability. Whether a customer encounters your brand on a website, social media, printed collateral, or in-store, a cohesive presentation reinforces the perception that your business is professional, thoughtful, and stable. In contrast, inconsistencies can create confusion, leading audiences to question your credibility. A strong, unified identity helps people feel more confident in engaging with your brand, because it appears intentional and well-managed.",
  },
  {
    heading: "Visual Systems Create Efficiency",
    body: "A cohesive visual identity isn’t just about good design—it’s a functional system that creates clarity and efficiency across all brand communications. When your brand assets are clearly defined—colours, typography, logo treatments, imagery styles—it becomes easier for your team or collaborators to produce on-brand content. This reduces the need for repeated approvals or reinvention, saving time and resources. It also ensures that no matter who’s producing materials, the final output feels consistently on-brand and reflects the values your business stands for.",
  },
  {
    heading: "Cohesion Drives Recognition",
    body: "Recognition is a key driver of brand success. In saturated markets, being remembered is essential to being chosen. When your brand’s visual identity is cohesive, it creates a memorable impression that can be quickly recalled the next time your product or service is needed. Over time, repeated exposure to a consistent visual language cements that recognition. Whether it’s your colour palette, logo shape, or visual tone, maintaining visual continuity builds brand equity and sets you apart in your category.",
  },
]

/** Published markdown articles as cards, newest first. */
export const realArticles: Article[] = getPublishedArticles().map(toArticleCard)

/** Template articles whose image isn’t already used by a real article (avoids repeats). */
const fillers = templateArticles.filter((t) => !realArticles.some((r) => r.image.src === t.image.src))
/** Fill to the reference grid (6 cards, 3 rows of 2), or to an even count beyond that. */
const gridSize = Math.max(6, realArticles.length + (realArticles.length % 2))

/** Every article card, real first, padded with placeholders to fill the grid. */
export const articles: Article[] = [
  ...realArticles,
  ...fillers.slice(0, Math.max(0, gridSize - realArticles.length)),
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
