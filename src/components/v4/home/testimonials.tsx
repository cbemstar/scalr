/**
 * 6. Testimonials (STORCK 3-column layout, 448px columns, gap 32) — built only from the five
 * real LinkedIn recommendations (src/content/shared/testimonials.ts), quoted verbatim.
 *
 * Column 1: summary card (STORCK “4.8/5”) + black fact card (“25+ Design Awards”).
 * Column 2: featured full quote (replaces STORCK's video card — no video).
 * Column 3: slide-in card + handwritten card quoting a short verbatim fragment.
 * Below: the other four recommendations in full, then the source footnote.
 */
import { initials, recommendations, type Recommendation } from "@/content/shared/testimonials"
import { testimonials as t } from "@/content/v4/home"
import { cn } from "@/lib/utils"

import { ArrowRight, Key, LinkedIn } from "../icons"
import { Reveal, SlideIn } from "../reveal"
import { LinkedInCard, RecommendationsNote } from "../linkedin-card"
import { SectionIntro } from "../section-intro"

const byId = (id: string) => recommendations.find((r) => r.id === id) as Recommendation

function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-sk-pill bg-sk-ink text-[15px] font-semibold tracking-[0.02em] text-white",
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

function Person({ r, dark }: { r: Recommendation; dark?: boolean }) {
  return (
    <figcaption className="flex items-center gap-3">
      <Initials name={r.name} className={dark ? "bg-white text-sk-ink" : undefined} />
      <span className="min-w-0">
        <span className="sk-body-l block">{r.name}</span>
        <span className={cn("sk-small block", dark ? "text-sk-muted-dark" : "text-sk-muted")}>
          {r.role} · {r.relationship}, {r.date}
        </span>
      </span>
    </figcaption>
  )
}

export function Testimonials() {
  const featured = byId(t.featuredId)
  const hand = byId(t.hand.id)
  const rest = t.restIds.map(byId)

  return (
    <section aria-labelledby="testimonials-title" className="sk-container sk-section">
      <SectionIntro label={t.intro.label} title={t.intro.title} titleId="testimonials-title" />

      <div className="mt-12 grid grid-cols-1 gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-3 min-[1200px]:gap-8">
        {/* Column 1 */}
        <Reveal className="flex flex-col gap-4 min-[1200px]:h-[680px]">
          <div className="flex flex-1 flex-col gap-8 rounded-sk-card bg-sk-surface p-8">
            <div className="flex flex-col gap-3">
              <p className="sk-body text-sk-muted">{t.summary.eyebrow}</p>
              <p className="flex items-baseline gap-3">
                <span className="sk-h3">{t.summary.value}</span>
                <span className="sk-h5">{t.summary.valueLabel}</span>
              </p>
              <p className="sk-body text-sk-muted">{t.summary.body}</p>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-4">
              <ul aria-hidden="true" className="flex">
                {recommendations.map((r, i) => (
                  <li key={r.id} className={cn(i > 0 && "-ml-3")}>
                    <Initials name={r.name} className="size-11 border-2 border-white text-[13px]" />
                  </li>
                ))}
              </ul>
              <a
                href={t.summary.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="sk-body group inline-flex min-h-11 min-w-0 items-center gap-2 underline decoration-1 underline-offset-4 hover:text-sk-muted"
              >
                <LinkedIn className="size-4" />
                {t.summary.link.label}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
          <div className="sk-on-dark relative flex h-[120px] items-center justify-center gap-4 overflow-hidden rounded-sk-card bg-black px-6 text-white">
            <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-50" />
            <Key className="relative size-7" />
            <p className="sk-h4 relative text-balance">{t.fact}</p>
          </div>
        </Reveal>

        {/* Column 2: featured quote */}
        <Reveal delay={0.3} className="min-[1200px]:h-[680px]">
          <figure className="sk-on-dark relative flex h-full flex-col justify-between gap-10 overflow-hidden rounded-sk-large bg-sk-ink p-8 text-sk-paper">
            <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-30" />
            <span aria-hidden="true" className="relative text-[96px] leading-[0.6] font-bold text-sk-muted-dark">
              “
            </span>
            <blockquote className="relative">
              <p className="sk-body-l">{featured.quote}</p>
            </blockquote>
            <div className="relative">
              <Person r={featured} dark />
            </div>
          </figure>
        </Reveal>

        {/* Column 3 */}
        <Reveal delay={0.4} className="flex flex-col gap-4 min-[810px]:col-span-2 min-[1200px]:col-span-1 min-[1200px]:h-[680px]">
          <div className="flex min-h-[120px] items-center overflow-hidden rounded-sk-card bg-sk-surface px-4 py-4 min-[480px]:px-6">
            <SlideIn className="flex items-center gap-4 rounded-full bg-gradient-to-r from-sk-line via-sk-surface-2 to-transparent py-2 pr-6 pl-2 min-[480px]:pr-16">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sk-ink text-white">
                <LinkedIn className="size-5" />
              </span>
              <span className="sk-h4 min-[480px]:whitespace-nowrap">{t.range}</span>
            </SlideIn>
          </div>
          <figure className="flex flex-1 flex-col justify-between gap-10 rounded-sk-card bg-sk-surface p-8">
            <Person r={hand} />
            <blockquote>
              <p className="sk-hand text-[26px] leading-[1.45]">
                “{t.hand.fragment}”
              </p>
            </blockquote>
          </figure>
        </Reveal>
      </div>

      {/* The rest, in full */}
      <ul className="mt-4 grid grid-cols-1 gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-8 min-[1200px]:grid-cols-4 min-[1200px]:gap-8">
        {rest.map((r, i) => (
          <Reveal as="li" key={r.id} delay={0.1 + i * 0.1}>
            <figure className="flex h-full flex-col justify-between gap-8 rounded-sk-card bg-sk-surface p-6">
              <blockquote>
                <p className="sk-body">“{r.quote}”</p>
              </blockquote>
              <Person r={r} />
            </figure>
          </Reveal>
        ))}
      </ul>
      <Reveal delay={0.1} className="mt-4 min-[1200px]:mt-8">
        <LinkedInCard />
      </Reveal>
      <RecommendationsNote className="mt-6" />
    </section>
  )
}
