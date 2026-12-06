/**
 * Post 3. Related posts (STORCK posts end at the footer; this adds the home “Articles” pattern):
 * a giant decorative “More articles” and the other published articles as tinted cards.
 */
import { getBlogCards } from "@/content/v4/articles"
import { postPage } from "@/content/v4/blog"

import { ArticleCardSmall } from "../article-card"
import { Button } from "../button"
import { GiantTitle } from "../giant-title"
import { Reveal } from "../reveal"

export function RelatedPosts({ slug }: { slug: string }) {
  const all = getBlogCards()
  const i = all.findIndex((c) => c.slug === slug)
  const cards = [...all.slice(i + 1), ...all.slice(0, Math.max(0, i))].slice(0, 2)
  if (!cards.length) return null

  return (
    <section aria-labelledby="related-title" className="sk-container pb-[var(--sk-section-y)]">
      <GiantTitle as="p" decorative estimate={7.6}>
        {postPage.related}
      </GiantTitle>
      <h2 id="related-title" className="sr-only">
        {postPage.relatedTitle}
      </h2>
      <ul className="relative grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:gap-8">
        {cards.map((card, n) => (
          <Reveal as="li" key={card.slug} delay={0.1 + n * 0.1}>
            <ArticleCardSmall card={card} tone={n === 0 ? "mint" : "cream"} className="min-[1200px]:min-h-[420px]" />
          </Reveal>
        ))}
      </ul>
      <div className="mt-10 flex justify-center">
        <Button href={postPage.back.href} label={postPage.allArticles} />
      </div>
    </section>
  )
}
