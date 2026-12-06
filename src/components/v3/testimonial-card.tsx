/**
 * Testimonial cards.
 * - feature: photo, 200px fade with 2px backdrop blur, quote (22/500) + name ✱ role.
 * - card: white, avatar top, quote (18/500) + name / role at the bottom.
 * Entries flagged `placeholder` get a data attribute so QA can find them.
 */
import Image from "next/image"

import type { Testimonial } from "@/content/v3/testimonials"
import { cn } from "@/lib/utils"

import { AsteriskIcon } from "./icons"

export function TestimonialCard({ testimonial: t, className }: { testimonial: Testimonial; className?: string }) {
  if (t.variant === "feature") {
    return (
      <figure
        data-placeholder={t.placeholder || undefined}
        className={cn(
          "relative isolate flex h-[445px] flex-col justify-end overflow-hidden rounded-lx-card bg-lx-ink min-[1200px]:h-[475px]",
          className
        )}
      >
        <Image
          src={t.image.src}
          alt={t.image.alt}
          fill
          sizes="(min-width: 1200px) 674px, calc(100vw - 40px)"
          className="-z-10 object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-[200px] bg-[image:var(--lx-image-fade)] backdrop-blur-[2px] [mask-image:linear-gradient(to_bottom,transparent,#000_40%)]"
        />
        <div className="flex flex-col gap-5 p-4 min-[1200px]:p-6">
          <blockquote className="lx-quote-l max-w-[600px] text-white">
            <p>{t.quote}</p>
          </blockquote>
          <figcaption className="lx-body flex flex-col gap-1 text-lx-on-dark min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:gap-2">
            <span>{t.name}</span>
            <AsteriskIcon size={12} className="hidden min-[1200px]:block" />
            <span>{t.role}</span>
          </figcaption>
        </div>
      </figure>
    )
  }

  return (
    <figure
      data-placeholder={t.placeholder || undefined}
      className={cn(
        "flex flex-col justify-between gap-14 rounded-lx-card bg-lx-surface p-4 min-[1200px]:h-[475px] min-[1200px]:p-5",
        className
      )}
    >
      <Image
        src={t.image.src}
        alt={t.image.alt}
        width={60}
        height={60}
        sizes="60px"
        className="size-[60px] rounded-lx-tile object-cover"
      />
      <div className="flex flex-col gap-6">
        <blockquote className="lx-quote-s text-lx-text">
          <p>{t.quote}</p>
        </blockquote>
        <figcaption className="lx-small flex flex-col gap-1">
          <span className="text-lx-secondary">{t.name}</span>
          <span className="text-lx-muted">{t.role}</span>
        </figcaption>
      </div>
    </figure>
  )
}
