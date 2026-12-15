"use client"

/**
 * /ai-renders — 1. Hero: the monthly-support hero panel (8px inset, ink, navy glow, grain) with the
 * plan-to-3D pair as the visual: the floor plan card, the 3D model floating over its corner, and
 * a giant decorative word fading into the bottom edge.
 */
import Image from "next/image"
import { useState } from "react"
import { motion } from "motion/react"

import { readyExamples, rendersHero } from "@/content/v4/renders"

import { Button } from "../button"
import { FitText } from "../fit-text"
import { NAV_TRIGGER_ID } from "../header"
import { CheckCircle } from "../icons"
import { heroDelays, skEase, skSpring } from "../motion"
import { isPreloading } from "../preloader"
import { BracketLabel } from "../section-intro"

export type RendersHeroCopy = Omit<typeof rendersHero, "title"> & { title: string }

/**
 * `copy` swaps the text for the focused landing pages. The visual is the example `pairId` when it
 * has a render, else the first example with one (photoreal pairs are listed first).
 */
export function RendersHero({ copy = rendersHero, pairId }: { copy?: RendersHeroCopy; pairId?: string }) {
  const h = copy
  const ready = readyExamples()
  const pair = ready.find((e) => e.id === pairId) ?? ready[0]
  const after = pair.heroAfter ?? pair.after!
  const [d] = useState(() => (isPreloading() ? heroDelays.withPreloader : heroDelays.direct))

  return (
    <section aria-labelledby="renders-title" className="p-2">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-hero bg-sk-ink text-sk-paper">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_78%_38%,var(--sk-accent)_0%,transparent_70%)] opacity-70"
        />
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-[0.28]" />

        <div className="grid gap-12 px-6 pt-[124px] pb-10 min-[810px]:px-8 min-[810px]:pt-[150px] min-[1200px]:grid-cols-[minmax(0,640fr)_minmax(0,680fr)] min-[1200px]:items-center min-[1200px]:gap-16 min-[1200px]:pb-6">
          <div className="flex min-w-0 flex-col gap-8">
            <motion.div
              data-sk-reveal=""
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.categories }}
            >
              <BracketLabel className="text-sk-note">{h.eyebrow}</BracketLabel>
            </motion.div>
            <motion.h1
              id="renders-title"
              data-sk-reveal=""
              className="sk-h1 max-w-[640px] text-white"
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.heading }}
            >
              {h.title}
            </motion.h1>
            <motion.div
              data-sk-reveal=""
              className="flex flex-col gap-8"
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.body }}
            >
              <p className="sk-lead max-w-[580px] text-sk-paper/90">{h.lead}</p>
              <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
                <Button href={h.cta.href} label={h.cta.label} variant="light" className="w-full min-[480px]:w-fit min-[480px]:min-w-[260px]" />
                <Button
                  href={h.secondary.href}
                  label={h.secondary.label}
                  className="w-full bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 min-[480px]:w-fit min-[480px]:min-w-[220px]"
                />
              </div>
              <ul aria-label="Good to know" className="flex flex-wrap gap-2">
                {h.reassurance.map((r) => (
                  <li key={r} className="sk-small flex items-center gap-2 rounded-sk-pill bg-sk-glass px-3 py-2 text-sk-paper">
                    <CheckCircle className="size-4 shrink-0 text-sk-note" />
                    {r}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <motion.div
            data-sk-reveal=""
            className="relative mx-auto w-full max-w-[680px] pb-[22%]"
            initial={{ opacity: 0, scale: 0.9, y: 120 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: skEase.card, delay: d.card + 0.2 }}
          >
            <div className="relative w-[78%] rounded-sk-large bg-white p-2 shadow-[0_0_24px_rgb(255_255_255/0.12)]">
              <Image
                src={pair.before.src}
                alt={pair.before.alt}
                width={1400}
                height={900}
                unoptimized
                loading="eager"
                fetchPriority="high"
                className="h-auto w-full rounded-sk-panel"
              />
              <span className="sk-label absolute top-5 left-5 rounded-sk-pill bg-sk-ink px-3 py-2 text-white">{pair.beforeLabel}</span>
            </div>
            <div className="absolute right-0 bottom-0 w-[70%]">
              <div className="sk-float relative rounded-sk-large bg-white p-2 shadow-[0_12px_40px_rgb(0_0_0/0.45)] ring-4 ring-sk-ink">
                <Image
                  src={after.src}
                  alt={after.alt}
                  width={1800}
                  height={1012}
                  unoptimized
                  loading="eager"
                  className="h-auto w-full rounded-sk-panel"
                />
                <span className="sk-label absolute top-5 right-5 rounded-sk-pill bg-sk-note px-3 py-2 text-sk-ink">{pair.afterLabel}</span>
              </div>
            </div>
          </motion.div>
        </div>

        <div aria-hidden="true" className="-mb-[4%] px-4 select-none">
          <FitText estimate={4.1} className="block pb-[0.06em] leading-[0.8] font-semibold tracking-[-0.04em] text-white/[0.07]">
            {h.word}
          </FitText>
        </div>
      </div>
      <div id={NAV_TRIGGER_ID} aria-hidden="true" />
    </section>
  )
}
