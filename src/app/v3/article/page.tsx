import type { Metadata } from "next"

import { ArticleCard } from "@/components/v3/article-card"
import { ScrollHero } from "@/components/v3/content/scroll-hero"
import { articles } from "@/content/v3/articles"
import { v3Routes } from "@/content/v3/site"

const lead =
  "Plain-English guides to using AI, websites and Google Ads in a New Zealand small business — what works, what it costs in time, and where to start."

export const metadata: Metadata = {
  title: "Articles — practical AI for NZ small businesses",
  description: lead,
  alternates: { canonical: v3Routes.articles },
  openGraph: { title: "Field notes — Scalr", description: lead, url: v3Routes.articles },
}

export default function ArticlesPage() {
  return (
    <>
      <ScrollHero
        id="lx-articles-title"
        title="Field notes"
        lead={lead}
        maxWidth={800}
        minScale={0.5}
        distance={773}
      />
      <section aria-labelledby="lx-articles-title" className="lx-container">
        <ul className="grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
          {articles.map((article, i) => (
            <li key={article.slug}>
              <ArticleCard article={article} variant="feature" headingLevel="h2" preload={i < 2} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
