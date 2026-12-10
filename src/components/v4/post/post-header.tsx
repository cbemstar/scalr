/**
 * Post 1. Header (STORCK blog post): mono “Back to blog” top-left, date + reading time above the
 * h1 in the 845px column, the author block bottom-left; then the full-width cover (r24) that
 * settles on scroll.
 */
import Link from "next/link"

import { formatDate } from "@/content/v4/articles"
import { postPage } from "@/content/v4/blog"
import { v4Routes } from "@/content/v4/site"
import type { MarkdownArticle } from "@/lib/v3/articles"

import { ArrowRight } from "../icons"
import { ParallaxImage } from "../parallax-image"
import { Reveal } from "../reveal"

function Calendar() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" strokeLinecap="round" />
    </svg>
  )
}

function Clock() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" />
    </svg>
  )
}

export function PostHeader({ article }: { article: MarkdownArticle }) {
  const a = postPage.author
  return (
    <header className="sk-container pt-[116px] min-[810px]:pt-[132px] min-[1200px]:pt-[124px]">
      <div className="grid gap-6 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:grid-rows-[auto_1fr] min-[1200px]:gap-x-16 min-[1200px]:gap-y-8">
        <Link
          href={postPage.back.href}
          className="sk-label group inline-flex min-h-11 w-fit items-center gap-2 text-sk-muted transition-colors hover:text-sk-ink"
        >
          <ArrowRight className="size-3.5 rotate-180 transition-transform group-hover:-translate-x-1" />
          {postPage.back.label}
        </Link>
        <div className="flex min-w-0 flex-col gap-6 min-[1200px]:col-start-2 min-[1200px]:row-span-2 min-[1200px]:row-start-1">
          <Reveal y={-40} delay={0}>
            <p className="sk-body flex flex-wrap items-center gap-x-6 gap-y-2 min-[1200px]:min-h-11">
              <span className="inline-flex items-center gap-2">
                <Calendar />
                <time dateTime={article.date}>{formatDate(article.date)}</time>
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock />
                {article.readingMinutes} {postPage.readingSuffix}
              </span>
              {article.updated !== article.date ? (
                <span className="text-sk-muted">
                  {postPage.updatedLabel} <time dateTime={article.updated}>{formatDate(article.updated)}</time>
                </span>
              ) : null}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="sk-h1">{article.title}</h1>
          </Reveal>
        </div>
        <Reveal
          fade
          delay={0.3}
          className="flex items-center gap-3 min-[1200px]:col-start-1 min-[1200px]:row-start-2 min-[1200px]:self-end min-[1200px]:pb-2"
        >
          <p className="flex flex-col">
            <span className="sk-body">
              <span className="sr-only">By </span>
              <Link href={v4Routes.about} rel="author" className="underline decoration-sk-line underline-offset-4 transition-colors hover:decoration-sk-ink">
                {a.name}
              </Link>
            </span>
            <span className="sk-body text-sk-muted">{a.role}</span>
          </p>
        </Reveal>
      </div>
      <Reveal className="mt-8 min-[1200px]:mt-10">
        <ParallaxImage
          src={article.cover}
          alt={article.coverAlt}
          preload
          sizes="(min-width: 1440px) 1408px, 100vw"
          frameClassName="aspect-[4/3] rounded-sk-large bg-sk-surface-2 min-[810px]:aspect-[16/9] min-[1200px]:aspect-auto min-[1200px]:h-[680px]"
          from={{ scale: 1.1, y: 0, opacity: 1 }}
        />
      </Reveal>
    </header>
  )
}
