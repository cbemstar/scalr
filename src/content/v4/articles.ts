/**
 * Blog cards for v4. Server-only: reuses the v3 markdown loader (`content/articles/*.md`) and
 * re-points each article at `/v4/blog/[slug]` (built in phase 2).
 */
import { getPublishedArticles, type MarkdownArticle } from "@/lib/v3/articles"

import { blogHref, type ImageAsset } from "./site"

export type BlogCard = {
  slug: string
  title: string
  description: string
  category: string
  /** ISO date (yyyy-mm-dd). */
  date: string
  readingMinutes: number
  author: string
  href: string
  image: ImageAsset
}

const toCard = (a: MarkdownArticle): BlogCard => ({
  slug: a.slug,
  title: a.title,
  description: a.description,
  category: a.category,
  date: a.date,
  readingMinutes: a.readingMinutes,
  author: a.author,
  href: blogHref(a.slug),
  image: { src: a.cover, alt: a.coverAlt, width: 1800, height: 1200 },
})

export function getBlogCards(limit?: number): BlogCard[] {
  const cards = getPublishedArticles().filter((a) => !a.placeholder).map(toCard)
  return typeof limit === "number" ? cards.slice(0, limit) : cards
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-NZ", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  )
}
