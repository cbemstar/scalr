/**
 * /v4/blog — STORCK Blog index: header + topic filter + the published markdown articles
 * (content/articles), big card first, tinted small cards after.
 */
import type { Metadata } from "next"

import { ArticleCardLarge, ArticleCardSmall } from "@/components/v4/article-card"
import { BlogIndex } from "@/components/v4/blog/blog-index"
import { getBlogCards } from "@/content/v4/articles"
import { blogPage } from "@/content/v4/blog"
import { v4Routes } from "@/content/v4/site"

// Re-checked hourly so an article dated today appears without a new deploy.
export const revalidate = 3600

export function generateMetadata(): Metadata {
  return {
    title: blogPage.meta.title,
    description: blogPage.meta.description,
    alternates: { canonical: v4Routes.blog },
    // Nothing to index until the first article is live.
    ...(getBlogCards().length === 0 && { robots: { index: false, follow: true } }),
  }
}

export default function V4BlogPage() {
  const cards = getBlogCards()
  const categories = [...new Set(cards.map((c) => c.category))]
  const items = cards.map((card, i) => ({
    slug: card.slug,
    category: card.category,
    large: <ArticleCardLarge card={card} />,
    small: <ArticleCardSmall card={card} tone={i % 2 === 0 ? "cream" : "mint"} />,
  }))
  return <BlogIndex items={items} categories={categories} />
}
