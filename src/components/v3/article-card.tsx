/**
 * Article cards.
 * - `feature`: full-bleed image, 200px dark fade, title + category ✱ date in white (hover: blur 2px).
 * - `text`: white card, arrow badge top-right that swaps diagonally on hover, title + category.
 */
import Image from "next/image"
import Link from "next/link"

import { formatArticleDate, type Article } from "@/content/v3/articles"
import { cn } from "@/lib/utils"

import { ArrowUpRightIcon, AsteriskIcon } from "./icons"

type Props = {
  article: Article
  variant?: "feature" | "text"
  sizes?: string
  className?: string
  headingLevel?: "h2" | "h3" | "h4"
  /** Above-the-fold card: preload the image (LCP). */
  preload?: boolean
}

export function ArticleCard({ article, variant = "feature", sizes, className, headingLevel = "h3", preload }: Props) {
  const Heading = headingLevel
  if (variant === "text") {
    return (
      <Link
        href={article.href}
        data-placeholder={article.placeholder || undefined}
        className={cn(
          "lx-hover-card flex min-h-[175px] flex-col items-end justify-between gap-6 rounded-lx-card bg-lx-surface p-4 min-[810px]:min-h-[251px] min-[1200px]:p-5",
          className
        )}
      >
        <span
          aria-hidden="true"
          className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lx-bg"
        >
          <ArrowUpRightIcon size={24} className="lx-arrow lx-arrow--rest absolute text-lx-muted" />
          <ArrowUpRightIcon size={24} className="lx-arrow lx-arrow--next absolute text-lx-secondary" />
        </span>
        <span className="flex w-full flex-col items-start gap-2 min-[1200px]:gap-2.5">
          <Heading className="lx-title-m text-lx-text">{article.title}</Heading>
          <span className="lx-small text-lx-muted">{article.category}</span>
        </span>
      </Link>
    )
  }

  return (
    <Link
      href={article.href}
      data-placeholder={article.placeholder || undefined}
      className={cn(
        "lx-hover-card lx-focus-light relative block aspect-[350/267] overflow-hidden rounded-lx-card bg-lx-ink min-[810px]:aspect-[674/515]",
        className
      )}
    >
      <Image
        src={article.image.src}
        alt={article.image.alt}
        fill
        {...(preload ? { preload: true } : {})}
        sizes={sizes ?? "(min-width: 1200px) 674px, calc(100vw - 40px)"}
        className="lx-hover-image lx-hover-image--article object-cover"
      />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[200px] bg-[image:var(--lx-image-fade)]" />
      <span
        aria-hidden="true"
        className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-lx-overlay text-white min-[1200px]:hidden"
      >
        <ArrowUpRightIcon size={24} />
      </span>
      <span className="absolute inset-x-4 bottom-4 flex flex-col gap-3 text-white min-[1200px]:inset-x-6 min-[1200px]:bottom-6">
        <Heading className="lx-title-l">{article.title}</Heading>
        <span className="lx-body flex flex-wrap items-center gap-3">
          <span>{article.category}</span>
          <AsteriskIcon size={16} />
          <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
        </span>
      </span>
    </Link>
  )
}
