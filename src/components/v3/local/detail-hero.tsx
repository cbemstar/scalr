/**
 * Landing-page hero, built from Luxina's project-detail hero (“Driplo”): tag + H1, then a row
 * with the lead and buttons (left) and a details table (right, 1px #DBDBE2 dividers), then a
 * wide r40 image. Load fade-up via the shared CSS `.lx-appear` (no JS needed).
 */
import Image from "next/image"

import type { DetailHeroContent } from "@/content/v3/ai-consulting"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { TrendUpIcon } from "../icons"

export function DetailHero({ content, id = "lx-page-title" }: { content: DetailHeroContent; id?: string }) {
  return (
    <section
      aria-labelledby={id}
      className="lx-container flex flex-col gap-10 pt-[120px] min-[1200px]:gap-[60px] min-[1200px]:pt-[180px]"
    >
      <div className="lx-appear flex flex-col gap-10 min-[1200px]:gap-[60px]">
        <div className="flex flex-col items-start gap-7 min-[1200px]:gap-8">
          <p className="flex items-center gap-2 rounded-lx-pill bg-lx-surface px-3 py-1.5 text-[16px] leading-[1.4] font-medium text-lx-accent shadow-[var(--lx-shadow-tag)] min-[1200px]:text-[18px]">
            <span>{content.tag}</span>
            <TrendUpIcon size={24} />
          </p>
          <h1 id={id} className="lx-display max-w-[1200px] text-lx-text">
            {content.title}
          </h1>
        </div>

        <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start min-[1200px]:justify-between">
          <div className="flex max-w-[600px] flex-col items-start gap-8">
            <p className="lx-lead text-lx-muted">{content.lead}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button label={content.primary.label} href={content.primary.href} variant="primary" />
              {content.secondary ? (
                <Button label={content.secondary.label} href={content.secondary.href} variant="secondary" />
              ) : null}
            </div>
          </div>

          <dl aria-label={content.detailsLabel} className="w-full min-[1200px]:w-[440px] min-[1200px]:shrink-0">
            {content.details.map((row, i) => (
              <div
                key={row.label}
                className={cn(
                  "flex items-baseline justify-between gap-6 py-4",
                  i > 0 && "border-t border-lx-line",
                  i === 0 && "pt-0"
                )}
              >
                <dt className="lx-body shrink-0 text-lx-muted">{row.label}</dt>
                <dd className="lx-body text-right text-lx-text">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="lx-appear relative aspect-[350/270] overflow-hidden rounded-[16px] bg-lx-line [--lx-appear-delay:0.2s] min-[810px]:aspect-[1360/810] min-[1200px]:rounded-lx-banner">
        <Image
          src={content.image.src}
          alt={content.image.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)"
          className="object-cover"
          data-placeholder={content.imagePlaceholder || undefined}
        />
      </div>
    </section>
  )
}
