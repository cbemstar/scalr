/**
 * Testimonial cards (real LinkedIn recommendations — no photos, so initials stand in).
 * - feature: dark card, large quote (22/500), name ✱ role.
 * - card: white card, initials tile top, quote (18/500), name / role at the bottom.
 */
import type { Testimonial } from "@/content/v3/testimonials"
import { initials } from "@/content/shared/testimonials"
import { cn } from "@/lib/utils"

import { AsteriskIcon } from "./icons"

function Source({ t, dark }: { t: Testimonial; dark?: boolean }) {
  return (
    <span className={cn("lx-small", dark ? "text-lx-on-dark" : "text-lx-muted")}>
      {t.relationship} · LinkedIn, {t.date}
    </span>
  )
}

export function TestimonialCard({ testimonial: t, className }: { testimonial: Testimonial; className?: string }) {
  if (t.variant === "feature") {
    return (
      <figure
        className={cn(
          "flex h-full flex-col justify-between gap-10 rounded-lx-card bg-lx-ink p-5 min-[1200px]:min-h-[475px] min-[1200px]:p-8",
          className
        )}
      >
        <span aria-hidden="true" className="font-lx-sans text-[72px] leading-[0.6] font-medium text-white/40">
          “
        </span>
        <div className="flex flex-col gap-6">
          <blockquote className="lx-quote-l max-w-[600px] text-white">
            <p>{t.quote}</p>
          </blockquote>
          <figcaption className="lx-body flex flex-col gap-1 text-lx-on-dark">
            <span className="flex flex-col gap-1 min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:gap-2">
              <span className="whitespace-nowrap text-white">{t.name}</span>
              <AsteriskIcon size={12} className="hidden min-[1200px]:block" />
              <span>{t.role}</span>
            </span>
            <Source t={t} dark />
          </figcaption>
        </div>
      </figure>
    )
  }

  return (
    <figure
      className={cn(
        "flex h-full flex-col justify-between gap-10 rounded-lx-card bg-lx-surface p-4 min-[1200px]:min-h-[475px] min-[1200px]:p-5",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="lx-body grid size-[60px] place-items-center rounded-lx-tile bg-lx-ink font-medium text-white"
      >
        {initials(t.name)}
      </span>
      <div className="flex flex-col gap-6">
        <blockquote className="lx-quote-s text-lx-text">
          <p>{t.quote}</p>
        </blockquote>
        <figcaption className="lx-small flex flex-col gap-1">
          <span className="text-lx-secondary">{t.name}</span>
          <span className="text-lx-muted">{t.role}</span>
          <Source t={t} />
        </figcaption>
      </div>
    </figure>
  )
}
