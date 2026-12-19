"use client"

/**
 * /renders — 1. Hero. The whole hero fits the first screen: a one-line pitch and the upload
 * button on the left, and the before/after doing the selling on the right. On load the divider
 * sweeps once across the pair, so the drawing turns into the render in front of the visitor,
 * then settles part-way and hands over to drag and keyboard.
 *
 * The sweep is the idea of Craftwork's Compare Slider Feature (Craftwork Motion UI), rebuilt on
 * the Blank compare slider already in src/components/v4/craftwork/compare-slider.tsx and the
 * hero panel's own tokens (ink, navy glow, grain, sticky-note labels).
 */
import { useEffect, useRef, useState } from "react"
import { animate, motion, useReducedMotion, type AnimationPlaybackControls } from "motion/react"

import { readyExamples, rendersHero } from "@/content/v4/renders"

import { Button } from "../button"
import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
  CompareSliderLabel,
} from "../craftwork/compare-slider"
import { NAV_TRIGGER_ID } from "../header"
import { CheckCircle } from "../icons"
import { heroDelays, skEase, skSpring } from "../motion"
import { isPreloading } from "../preloader"
import { BracketLabel } from "../section-intro"

export type RendersHeroCopy = Omit<typeof rendersHero, "title"> & { title: string }

/** Where the divider rests after the sweep, as a share of the width from the drawing side. */
const REST = 42

/**
 * `copy` swaps the text for the focused landing pages. The visual is the example `pairId` when it
 * has a render, else the first example with one (the pixel-aligned floor plan pair is first).
 */
export function RendersHero({ copy = rendersHero, pairId }: { copy?: RendersHeroCopy; pairId?: string }) {
  const h = copy
  const ready = readyExamples()
  const pair = ready.find((e) => e.id === pairId) ?? ready[0]
  const after = pair.after!
  const [d] = useState(() => (isPreloading() ? heroDelays.withPreloader : heroDelays.direct))

  const reduce = useReducedMotion()
  // Null until the sweep or the visitor moves it: the drawing in full, or the resting split when
  // the visitor prefers less motion.
  const [value, setValue] = useState<number | null>(null)
  const shown = value ?? (reduce ? REST : 100)
  const sweep = useRef<AnimationPlaybackControls | null>(null)
  const touched = useRef(false)

  // One sweep on load: drawing → full render → rest. Any drag or key press takes over at once.
  useEffect(() => {
    if (reduce) return
    let cancelled = false
    const start = window.setTimeout(() => {
      if (touched.current) return
      sweep.current = animate(100, 0, {
        duration: 1.5,
        ease: skEase.standard,
        onUpdate: (v) => {
          if (!cancelled) setValue(v)
        },
        onComplete: () => {
          if (cancelled || touched.current) return
          sweep.current = animate(0, REST, {
            type: "spring",
            bounce: 0.15,
            duration: 1,
            onUpdate: (v) => {
              if (!cancelled) setValue(v)
            },
          })
        },
      })
    }, (d.card + 0.9) * 1000)
    return () => {
      cancelled = true
      window.clearTimeout(start)
      sweep.current?.stop()
    }
  }, [reduce, d.card])

  const takeOver = () => {
    touched.current = true
    sweep.current?.stop()
  }

  return (
    <section aria-labelledby="renders-title" className="p-2">
      <div className="sk-on-dark relative isolate flex min-h-[calc(100svh-16px)] flex-col overflow-hidden rounded-sk-hero bg-sk-ink text-sk-paper min-[1200px]:h-[calc(100svh-16px)] min-[1200px]:max-h-[1040px] min-[1200px]:min-h-[620px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(55%_60%_at_74%_52%,var(--sk-accent)_0%,transparent_70%)] opacity-70"
        />
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-[0.28]" />

        <div className="grid flex-1 grid-rows-[auto_minmax(0,1fr)] gap-5 px-4 pt-[88px] pb-4 min-[810px]:gap-8 min-[810px]:px-8 min-[810px]:pt-[120px] min-[810px]:pb-8 min-[1200px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[1200px]:grid-rows-1 min-[1200px]:items-center min-[1200px]:gap-12 min-[1200px]:pt-[112px]">
          <div className="flex min-w-0 flex-col gap-4 min-[810px]:gap-6">
            <motion.div
              data-sk-reveal=""
              className="max-[809px]:hidden"
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.categories }}
            >
              <BracketLabel className="text-sk-note">{h.eyebrow}</BracketLabel>
            </motion.div>
            <motion.h1
              id="renders-title"
              data-sk-reveal=""
              className="max-w-[560px] text-[clamp(30px,1.2rem+2.4vw,54px)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white"
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.heading }}
            >
              {h.title}
            </motion.h1>
            <motion.div
              data-sk-reveal=""
              className="flex flex-col gap-4 min-[810px]:gap-6"
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.body }}
            >
              <p className="sk-lead max-w-[480px] text-pretty text-sk-paper/85 max-[809px]:text-[16px] max-[809px]:leading-[1.45]">{h.lead}</p>
              <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
                <Button href={h.cta.href} label={h.cta.label} variant="light" className="w-full min-[480px]:w-fit min-[480px]:min-w-[240px]" />
                <Button
                  href={h.secondary.href}
                  label={h.secondary.label}
                  className="w-full bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 max-[809px]:hidden min-[480px]:w-fit"
                />
              </div>
              <ul aria-label="Good to know" className="flex flex-wrap gap-x-5 gap-y-2">
                {h.reassurance.slice(1).map((r) => (
                  <li key={r} className="sk-small flex items-center gap-2 text-sk-paper/80 [&:nth-child(n+2)]:max-[809px]:hidden">
                    <CheckCircle className="size-4 shrink-0 text-sk-note" />
                    {r}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* The card keeps the pair's own shape and grows to whatever room the screen leaves. On
              phones it fills the width and up to a square, cropping the sides of both images alike. */}
          <motion.div
            data-sk-reveal=""
            className="flex min-h-[190px] items-start justify-center [container-type:size] min-[810px]:items-center min-[1200px]:h-full"
            initial={{ opacity: 0, scale: 0.94, y: 60 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: skEase.card, delay: d.card + 0.2 }}
          >
            <div
              className="rounded-sk-large bg-white p-1.5 shadow-[0_24px_80px_rgb(0_0_0/0.5)] max-[809px]:!w-full max-[809px]:h-[min(100cqh,100cqw)] min-[810px]:p-2"
              style={{ width: "min(100cqw, calc((100cqh - 16px) * 1.4 + 16px))" }}
            >
              <CompareSlider
                value={shown}
                onValueChange={(v) => {
                  takeOver()
                  setValue(v)
                }}
                onPointerDown={takeOver}
                onKeyDown={takeOver}
                aria-label={`${pair.beforeLabel} to ${pair.afterLabel.toLowerCase()}: drag to compare`}
                className="rounded-sk-panel bg-[#f6f6f4] ring-0 max-[809px]:h-full max-[809px]:!aspect-auto"
                style={{ aspectRatio: "7 / 5" }}
              >
                <CompareSliderAfter>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={after.src} alt={after.alt} draggable={false} fetchPriority="high" />
                </CompareSliderAfter>
                <CompareSliderBefore className="bg-[#f6f6f4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pair.before.src}
                    alt={pair.before.alt}
                    draggable={false}
                    fetchPriority="high"
                    className={pair.aligned ? undefined : "!object-contain p-4"}
                  />
                </CompareSliderBefore>
                <CompareSliderHandle />
                <CompareSliderLabel side="before" className="bg-sk-ink text-white max-[809px]:px-2 max-[809px]:py-1 max-[809px]:text-[10px]">
                  {pair.beforeLabel}
                </CompareSliderLabel>
                <CompareSliderLabel side="after" className="bg-sk-note text-sk-ink backdrop-blur-none max-[809px]:px-2 max-[809px]:py-1 max-[809px]:text-[10px]">
                  {pair.afterLabel}
                </CompareSliderLabel>
              </CompareSlider>
            </div>
          </motion.div>
        </div>
      </div>
      <div id={NAV_TRIGGER_ID} aria-hidden="true" />
    </section>
  )
}
