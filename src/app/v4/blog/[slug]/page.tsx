/**
 * /v4/blog/[slug] — STORCK blog post layout for the markdown articles (content/articles), with
 * Article, BreadcrumbList and FAQPage JSON-LD mirroring /v3/article/[slug] (v4 URLs). The v4
 * layout's noindex is inherited — this is a preview of the redesign.
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PostBody } from "@/components/v4/post/post-body"
import { PostHeader } from "@/components/v4/post/post-header"
import { RelatedPosts } from "@/components/v4/post/related-posts"
import { siteConfig } from "@/config/site"
import { getV4Article, getV4ArticleSlugs } from "@/content/v4/articles"
import { v4Routes } from "@/content/v4/site"

import "./prose.css"

type Props = { params: Promise<{ slug: string }> }

// Articles dated in the future are left out of the build; when their day comes they render on
// first request (dynamicParams) and every post is re-checked hourly.
export const dynamicParams = true
export const revalidate = 3600

export function generateStaticParams() {
  return getV4ArticleSlugs().map((slug) => ({ slug }))
}

const abs = (path: string) => new URL(path, siteConfig.url).toString()

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = getV4Article(slug)
  if (!article) return {}
  return {
    title: { absolute: article.title.length <= 52 ? `${article.title} | Scalr` : article.title },
    description: article.description,
    keywords: [article.targetKeyword, ...article.secondaryKeywords],
    authors: [{ name: article.author }],
    alternates: { canonical: article.v4Href },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url: article.v4Href,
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
  }
}

function buildJsonLd(article: NonNullable<ReturnType<typeof getV4Article>>) {
  const url = abs(article.v4Href)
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
        url: abs(v4Routes.about),
      },
      publisher: org,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs(v4Routes.home) },
        { "@type": "ListItem", position: 2, name: "Blog", item: abs(v4Routes.blog) },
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

export default async function V4PostPage({ params }: Props) {
  const { slug } = await params
  const article = getV4Article(slug)
  if (!article) notFound()

  return (
    <>
      {buildJsonLd(article).map((node, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(node).replace(/</g, "\\u003c") }}
        />
      ))}
      <article>
        <PostHeader article={article} />
        <PostBody article={article} />
      </article>
      <RelatedPosts slug={article.slug} />
    </>
  )
}
