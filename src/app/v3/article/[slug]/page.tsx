/**
 * Article detail (reference: /article/the-power-of-a-cohesive-visual-identity).
 * Full-bleed rounded hero with scroll zoom (§4.5) → 800px reading column → FAQ → "Read more".
 *
 * Real articles come from `content/articles/*.md` (src/lib/v3/articles.ts) and output Article,
 * FAQPage and BreadcrumbList JSON-LD. Luxina template articles (`placeholder: true`) keep a
 * sample page so existing links work, but are noindex and get no structured data.
 */
import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"

import { ArticleCard } from "@/components/v3/article-card"
import { AsteriskIcon } from "@/components/v3/icons"
import { ScrollZoom } from "@/components/v3/scroll-zoom"
import { siteConfig } from "@/config/site"
import {
  articles,
  formatArticleDate,
  realArticles,
  templateArticleBody,
  templateArticles,
  type Article,
} from "@/content/v3/articles"
import { v3Routes } from "@/content/v3/site"
import { getPublishedArticle, getPublishedArticles, type MarkdownArticle } from "@/lib/v3/articles"

import "../prose.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  const slugs = new Set([
    ...getPublishedArticles().map((a) => a.slug),
    ...templateArticles.map((a) => a.slug),
  ])
  return [...slugs].map((slug) => ({ slug }))
}

const abs = (path: string) => new URL(path, siteConfig.url).toString()

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = getPublishedArticle(slug)
  if (article) {
    return {
      // Keep the <title> within ~60 characters: add the brand only when it fits.
      title: { absolute: article.title.length <= 52 ? `${article.title} | Scalr` : article.title },
      description: article.description,
      keywords: [article.targetKeyword, ...article.secondaryKeywords],
      authors: [{ name: article.author }],
      alternates: { canonical: article.href },
      openGraph: {
        type: "article",
        title: article.title,
        description: article.description,
        url: article.href,
        publishedTime: article.date,
        modifiedTime: article.updated,
        authors: [article.author],
        section: article.category,
        images: [{ url: article.cover, alt: article.coverAlt }],
      },
      twitter: {
        card: "summary_large_image",
        title: article.title,
        description: article.description,
        images: [article.cover],
      },
      ...(article.placeholder ? { robots: { index: false, follow: true } } : {}),
    }
  }
  const template = templateArticles.find((a) => a.slug === slug)
  if (!template) return {}
  return {
    title: template.title,
    alternates: { canonical: template.href },
    // Luxina sample article — not Scalr content.
    robots: { index: false, follow: true },
  }
}

function buildJsonLd(article: MarkdownArticle) {
  const url = abs(article.href)
  const org = {
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    name: "Scalr",
    url: siteConfig.url,
    logo: { "@type": "ImageObject", url: abs("/social/scalr-facebook-profile.png") },
  }
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.description,
      image: [abs(article.cover)],
      datePublished: article.date,
      dateModified: article.updated,
      inLanguage: "en-NZ",
      articleSection: article.category,
      keywords: [article.targetKeyword, ...article.secondaryKeywords].join(", "),
      wordCount: article.wordCount,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: {
        "@type": "Person",
        name: "Karan",
        jobTitle: "Founder",
        worksFor: { "@id": org["@id"] },
        url: abs(v3Routes.about),
      },
      publisher: org,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs(v3Routes.home) },
        { "@type": "ListItem", position: 2, name: "Articles", item: abs(v3Routes.articles) },
        { "@type": "ListItem", position: 3, name: article.title, item: url },
      ],
    },
  ]
  if (article.faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: article.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    })
  }
  return graph.map((node) => ({ "@context": "https://schema.org", ...node }))
}

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  )
}

/**
 * Two other cards for "Read more": real articles first (the ones after this one, wrapping),
 * then template placeholders only if there aren't enough real ones.
 */
function readMore(slug: string): Article[] {
  const i = realArticles.findIndex((a) => a.slug === slug)
  const real = i >= 0 ? [...realArticles.slice(i + 1), ...realArticles.slice(0, i)] : realArticles
  const rest = articles.filter((a) => a.placeholder && a.slug !== slug)
  return [...real, ...rest].filter((a) => a.slug !== slug).slice(0, 2)
}

type HeroData = { title: string; date: string; category: string; cover: string; coverAlt: string }

function Hero({ data }: { data: HeroData }) {
  return (
    <header className="flex h-svh min-h-[560px] flex-col px-3 pt-[70px] pb-3 min-[1200px]:pt-[88px]">
      <div className="relative flex-1 overflow-hidden rounded-lx-banner bg-lx-ink">
        <ScrollZoom rate={0.00018} shift={0.036} maxScale={1.5} maxShift={100}>
          <Image
            src={data.cover}
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
        </ScrollZoom>
        <span aria-hidden="true" className="absolute inset-0 bg-lx-overlay" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[50%] bg-[linear-gradient(180deg,rgb(5_5_5/0)_0%,rgb(5_5_5/0.45)_100%)]" />
        <div className="lx-appear absolute inset-x-5 bottom-5 flex max-w-[800px] flex-col gap-4 text-white min-[1200px]:inset-x-10 min-[1200px]:bottom-10 min-[1200px]:gap-6">
          <p className="lx-body flex flex-wrap items-center gap-3">
            <time dateTime={data.date}>{formatArticleDate(data.date)}</time>
            <AsteriskIcon size={16} aria-hidden="true" />
            <span>{data.category}</span>
          </p>
          <h1 className="lx-h2">{data.title}</h1>
        </div>
      </div>
    </header>
  )
}

function ReadMore({ slug }: { slug: string }) {
  const cards = readMore(slug)
  if (!cards.length) return null
  return (
    <section aria-labelledby="lx-read-more" className="lx-container pt-[100px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col gap-10 min-[1200px]:gap-[60px]">
        <h2 id="lx-read-more" className="lx-h2 text-lx-text">
          Read more
        </h2>
        <ul className="grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
          {cards.map((card) => (
            <li key={card.slug}>
              <ArticleCard article={card} variant="feature" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = getPublishedArticle(slug)

  if (!article) {
    const template = templateArticles.find((a) => a.slug === slug)
    if (!template) notFound()
    return (
      <article data-placeholder="true">
        <Hero
          data={{
            title: template.title,
            date: template.date,
            category: template.category,
            cover: template.image.src,
            coverAlt: template.image.alt,
          }}
        />
        <div className="lx-prose mx-auto max-w-[840px] px-5 pt-[100px]">
          {templateArticleBody.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              <p>{s.body}</p>
            </section>
          ))}
        </div>
        <ReadMore slug={slug} />
      </article>
    )
  }

  const showLd = !article.placeholder
  return (
    <>
      {showLd ? buildJsonLd(article).map((node, i) => <JsonLd key={i} data={node} />) : null}
      <article data-placeholder={article.placeholder || undefined}>
        <Hero data={article} />
        <div className="mx-auto max-w-[840px] px-5 pt-[100px]">
          <p className="lx-small mb-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-lx-muted">
            <span>
              By <span className="text-lx-text">{article.author}</span>
            </span>
            <AsteriskIcon size={12} aria-hidden="true" />
            {article.updated !== article.date ? (
              <>
                <span>
                  Updated <time dateTime={article.updated}>{formatArticleDate(article.updated)}</time>
                </span>
                <AsteriskIcon size={12} aria-hidden="true" />
              </>
            ) : null}
            <span>{article.readingMinutes} min read</span>
          </p>
          <div className="lx-prose" dangerouslySetInnerHTML={{ __html: article.html }} />
          {article.faq.length ? (
            <section aria-labelledby="lx-article-faq" className="lx-prose mt-[60px]">
              <h2 id="lx-article-faq">Frequently asked questions</h2>
              <dl className="lx-prose__faq">
                {article.faq.map((f) => (
                  <div key={f.q}>
                    <dt>{f.q}</dt>
                    <dd>{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
        <ReadMore slug={slug} />
      </article>
    </>
  )
}
