/** Articles: split header, then a large feature card + 2×2 text cards (stacked below 1200px). */
import { articlesSection } from "@/content/v3/home"
import { featuredArticle, homeArticleList } from "@/content/v3/articles"

import { ArticleCard } from "../article-card"
import { SectionHeading } from "../section-heading"

export function Articles() {
  return (
    <section aria-labelledby="lx-articles-title" className="lx-container">
      <div className="flex flex-col gap-10 min-[1200px]:gap-[60px]">
        <SectionHeading id="lx-articles-title" header={articlesSection} align="split" />
        <div className="grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
          <ArticleCard article={featuredArticle} variant="feature" />
          <ul className="grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
            {homeArticleList.map((article) => (
              <li key={article.slug} className="flex">
                <ArticleCard article={article} variant="text" className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
