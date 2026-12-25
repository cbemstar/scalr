/**
 * 10. Blog (STORCK “Articles”): giant title, one big card + two tinted cards from the real
 * markdown articles (content/articles), then the “see all” bar.
 */
import Image from "next/image"

import { getBlogCards } from "@/content/v4/articles"
import { blog } from "@/content/v4/home"

import { ArticleCardLarge, ArticleCardSmall } from "../article-card"
import { Button } from "../button"
import { GiantTitle } from "../giant-title"
import { Reveal } from "../reveal"

export function Blog() {
  const [first, ...rest] = getBlogCards(3)
  if (!first) return null
  const covers = getBlogCards(3).map((c) => c.image)

  return (
    <section aria-labelledby="blog-title" className="sk-container sk-section">
      <GiantTitle id="blog-title" estimate={4.3}>
        {blog.title}
      </GiantTitle>
      <ul className="relative grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-[688fr_328fr_328fr] min-[1200px]:gap-8">
        <Reveal as="li" className="min-[810px]:col-span-2 min-[1200px]:col-span-1">
          <ArticleCardLarge card={first} />
        </Reveal>
        {rest.map((card, i) => (
          <Reveal as="li" key={card.slug} delay={0.3 + i * 0.1}>
            <ArticleCardSmall card={card} tone={i === 0 ? "mint" : "cream"} />
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-8">
        <div className="flex flex-col gap-4 rounded-sk-large bg-sk-surface p-5 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between">
          <div className="flex items-center gap-4">
            <ul aria-hidden="true" className="hidden shrink-0 min-[810px]:flex">
              {covers.map((c, i) => (
                <li key={c.src} className={i > 0 ? "-ml-4" : undefined}>
                  <Image
                    src={c.src}
                    alt=""
                    width={48}
                    height={48}
                    sizes="48px"
                    className="size-12 rounded-sk-pill border-2 border-white object-cover"
                    style={{ rotate: `${(i - 1) * 6}deg` }}
                  />
                </li>
              ))}
            </ul>
            <p className="sk-body-l">{blog.bar}</p>
          </div>
          <Button href={blog.seeAll.href} label={blog.seeAll.label} className="shrink-0" />
        </div>
      </Reveal>
    </section>
  )
}
