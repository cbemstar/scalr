/**
 * Blog cards (STORCK “Articles”): a big white card (688×520) with the cover on the right half,
 * and small 328×520 tinted cards (mint / cream) with the title at the bottom. Hover: the
 * author avatar grows 40→60 and the big card's image scales 1.1. Shared with /v4/blog (phase 2).
 */
import Image from "next/image"
import Link from "next/link"

import { formatDate, type BlogCard } from "@/content/v4/articles"
import { hero } from "@/content/v4/home"
import { cn } from "@/lib/utils"

import { PlusCircle } from "./icons"
import { ParallaxImage } from "./parallax-image"

function Avatar() {
  return (
    <Image
      src={hero.card.image.src}
      alt=""
      width={60}
      height={60}
      sizes="60px"
      className="size-10 rounded-sk-pill object-cover transition-all duration-[var(--sk-duration-roll)] ease-[var(--sk-ease-spring)] group-hover:size-[60px] group-focus-visible:size-[60px]"
    />
  )
}

function Meta({ card }: { card: BlogCard }) {
  return (
    <p className="sk-label text-sk-muted">
      <time dateTime={card.date}>{formatDate(card.date)}</time> · {card.readingMinutes} min read
    </p>
  )
}

export function ArticleCardLarge({ card, className }: { card: BlogCard; className?: string }) {
  return (
    <Link
      href={card.href}
      className={cn(
        "sk-hover-card sk-hover-card--soft group grid h-full gap-6 rounded-sk-large bg-sk-surface p-4 min-[810px]:grid-cols-2 min-[810px]:p-8 min-[1200px]:min-h-[520px]",
        className
      )}
    >
      <div className="flex flex-col gap-6">
        <div className="h-[60px]">
          <Avatar />
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <Meta card={card} />
          <h3 className="sk-h4">{card.title}</h3>
          <p className="sk-body text-sk-muted">{card.description}</p>
        </div>
      </div>
      <ParallaxImage
        src={card.image.src}
        alt={card.image.alt}
        sizes="(min-width: 1200px) 300px, (min-width: 810px) 45vw, 100vw"
        frameClassName="order-first aspect-[4/3] rounded-sk-panel bg-sk-surface-2 min-[810px]:order-none min-[810px]:aspect-auto min-[810px]:h-full"
        className="sk-hover-image"
      />
    </Link>
  )
}

export function ArticleCardSmall({ card, tone, className }: { card: BlogCard; tone: "mint" | "cream"; className?: string }) {
  return (
    <Link
      href={card.href}
      className={cn(
        "group flex h-full min-h-[360px] flex-col justify-between gap-10 rounded-sk-large p-8 transition-colors min-[1200px]:min-h-[520px]",
        tone === "mint" ? "bg-sk-mint hover:bg-[#e0f0d2]" : "bg-sk-cream hover:bg-[#fcecd0]",
        className
      )}
    >
      <div className="flex h-[60px] items-start justify-between">
        <Avatar />
        <PlusCircle className="size-6 text-sk-muted transition-transform duration-300 group-hover:rotate-90" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col gap-3">
        <Meta card={card} />
        <h3 className="sk-h4">{card.title}</h3>
      </div>
    </Link>
  )
}
