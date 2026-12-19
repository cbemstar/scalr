"use client"

/**
 * 6. Testimonials as a spotlight (Karan's pick, 20 Dec 2026), after Craftwork's free
 * "Testimonials 02" (Blank): one recommendation at a time on a dark card, a large pull quote on
 * the left and the full recommendation on the right, with a row of name tabs underneath.
 * Replaces the STORCK three-column layout, whose tall columns were hard to read.
 *
 * Built only from the five real LinkedIn recommendations (src/content/shared/testimonials.ts),
 * quoted verbatim. Each pull quote is a sentence copied from that recommendation.
 *
 * Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End). The quote moves on every
 * `intervalSeconds`, with a thin progress line; it pauses on hover or keyboard focus, while the
 * section is off screen, and stops for good once a visitor picks a tab. No autoplay under
 * reduced motion. Below 1200px the full recommendation folds behind "Read in full".
 */
import { useCallback, useEffect, useId, useRef, useState } from "react"

import { initials, recommendations, type Recommendation } from "@/content/shared/testimonials"
import { testimonials as t } from "@/content/v4/home"
import { cn } from "@/lib/utils"

import { LinkedInCard, RecommendationsNote } from "../linkedin-card"
import { useSkReducedMotion } from "../motion"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

type Item = Recommendation & { pull: string }

const items: Item[] = t.spotlight.map((s) => {
  const r = recommendations.find((x) => x.id === s.id)
  if (!r) throw new Error(`testimonials: no recommendation "${s.id}"`)
  return { ...r, pull: s.pull }
})

function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-sk-pill bg-sk-ink text-[14px] font-semibold tracking-[0.02em] text-white",
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

/** First part of a role line ("Strategic Partner · Strategy Creative; …" → "Strategic Partner"). */
const shortRole = (role: string) => role.split(" · ")[0]
const pad = (n: number) => String(n).padStart(2, "0")

export function Testimonials() {
  const uid = useId()
  const reduced = useSkReducedMotion()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [visible, setVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const running = !reduced && !stopped && !paused && visible
  const ms = t.intervalSeconds * 1000

  // Only run while the section is on screen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Advance on a timer; restarts whenever the quote changes or play resumes.
  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => {
      setActive((a) => (a + 1) % items.length)
      setExpanded(false)
    }, ms)
    return () => window.clearTimeout(id)
  }, [running, active, ms])

  const select = useCallback((i: number, focus = false) => {
    setActive(i)
    setExpanded(false)
    setStopped(true)
    if (focus) tabRefs.current[i]?.focus()
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = items.length - 1
    let next: number | null = null
    if (e.key === "ArrowRight") next = active === last ? 0 : active + 1
    else if (e.key === "ArrowLeft") next = active === 0 ? last : active - 1
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = last
    if (next === null) return
    e.preventDefault()
    select(next, true)
  }

  const r = items[active]
  const panelId = `${uid}-panel`
  const fullId = `${uid}-full`

  return (
    <section ref={sectionRef} aria-labelledby="testimonials-title" className="sk-container sk-section">
      <SectionIntro label={t.intro.label} title={t.intro.title} titleId="testimonials-title" />

      <Reveal
        className="mt-12 min-[1200px]:mt-16"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        {/* Spotlight card */}
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${active}`}
          className="sk-on-dark relative overflow-hidden rounded-sk-large bg-sk-ink text-sk-paper"
        >
          <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-30" />
          <figure
            key={r.id}
            className="relative grid gap-8 p-6 animate-[sk-testimonial-in_0.5s_ease-out] min-[810px]:p-10 min-[1200px]:grid-cols-[1.25fr_1fr] min-[1200px]:gap-14 min-[1200px]:p-14 motion-reduce:animate-none"
          >
            <div className="flex flex-col gap-8 min-[1200px]:gap-10">
              <p className="sk-label text-sk-muted-dark">
                {r.relationship} · {pad(active + 1)} / {pad(items.length)}
              </p>
              <blockquote>
                <p className="text-[24px] leading-[1.22] font-semibold tracking-[-0.02em] text-balance min-[810px]:text-[32px] min-[1200px]:text-[38px]">
                  “{r.pull}”
                </p>
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <Initials name={r.name} className="bg-white text-sk-ink" />
                <span className="min-w-0">
                  <span className="sk-body-l block">{r.name}</span>
                  <span className="sk-small block text-sk-muted-dark">
                    {shortRole(r.role)} · {r.relationship}, {r.date}
                  </span>
                </span>
              </figcaption>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/12 pt-6 min-[1200px]:border-t-0 min-[1200px]:pt-0">
              <p className="sk-label text-sk-muted-dark">Full recommendation</p>
              <p id={fullId} className={cn("sk-body text-sk-paper/80", !expanded && "max-[1199px]:line-clamp-4")}>
                “{r.quote}”
              </p>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={fullId}
                onClick={() => setExpanded((v) => !v)}
                className="sk-small min-h-11 w-fit text-sk-paper underline decoration-1 underline-offset-4 hover:text-sk-muted-dark min-[1200px]:hidden"
              >
                {expanded ? t.readLess : `${t.readFull} +`}
              </button>
            </div>
          </figure>

          {/* Progress line for the timer */}
          {running ? (
            <span
              key={`bar-${active}`}
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-[#C8CEFF]"
              style={{ animation: `sk-testimonial-progress ${ms}ms linear forwards` }}
            />
          ) : null}
        </div>

        {/* Name tabs */}
        <div
          role="tablist"
          aria-label="Recommendations"
          onKeyDown={onKeyDown}
          className="-mx-[var(--sk-gutter)] mt-2 flex snap-x gap-2 overflow-x-auto px-[var(--sk-gutter)] py-1 [scrollbar-width:none] min-[1200px]:mx-0 min-[1200px]:grid min-[1200px]:grid-cols-5 min-[1200px]:overflow-visible min-[1200px]:px-0"
        >
          {items.map((it, i) => {
            const on = i === active
            return (
              <button
                key={it.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                id={`${uid}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={panelId}
                tabIndex={on ? 0 : -1}
                onClick={() => select(i)}
                className={cn(
                  "flex min-h-11 w-[210px] shrink-0 snap-start items-center gap-3 rounded-sk-panel bg-sk-surface p-3 text-left transition-[box-shadow] min-[1200px]:w-auto",
                  on ? "ring-2 ring-sk-ink" : "ring-1 ring-transparent hover:ring-sk-line"
                )}
              >
                <Initials name={it.name} className={cn("size-9 text-[12px]", !on && "bg-sk-line text-sk-ink")} />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold">{it.name}</span>
                  <span className="block text-[12px] text-sk-muted">{it.relationship}</span>
                </span>
              </button>
            )
          })}
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-4 min-[1200px]:mt-8">
        <LinkedInCard />
      </Reveal>
      <RecommendationsNote className="mt-6" />
    </section>
  )
}
