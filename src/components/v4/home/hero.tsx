"use client"

/**
 * 1. Hero: an 8px-inset card (r32) over the Fluid Motion liquid field (components/ui/webgl-liquid,
 * in the Scalr navy ramp). Text sits bottom-left: services eyebrow, the h1, body and two CTAs;
 * the book-a-call card sits bottom-right where the liquid is brightest.
 *
 * Height: the card fills the viewport (100svh − the 8px inset).
 *
 * Entrance (spec §d): eyebrow/h1 y −60 (spring 121/27/.3), body y −40, card scale .8 + y 180
 * (1s tween). The liquid wipes in from the left as the heading lands. Delays wait for the
 * preloader when it plays, otherwise start at once.
 */
import Link from "next/link"
import { useState } from "react"
import { motion } from "motion/react"

import { WebGLLiquid } from "@/components/ui/webgl-liquid"
import { hero } from "@/content/v4/home"

import { Button } from "../button"
import { NAV_TRIGGER_ID } from "../header"
import { ArrowRight } from "../icons"
import { heroDelays, skEase, skSpring } from "../motion"
import { isPreloading } from "../preloader"

export function Hero() {
  const [d] = useState(() => (isPreloading() ? heroDelays.withPreloader : heroDelays.direct))

  return (
    <section aria-labelledby="hero-title" className="p-2">
      <div className="sk-on-dark relative isolate flex min-h-[calc(100svh-16px)] flex-col overflow-hidden rounded-sk-hero bg-sk-ink text-white [clip-path:inset(0_round_var(--sk-radius-hero))]">
        <WebGLLiquid
          aria-hidden="true"
          title=""
          subtitle=""
          description=""
          speed={0.8}
          delayMs={Math.round(d.heading * 1000)}
          revealDuration={1.6}
          className="!absolute inset-0 -z-20 !min-h-0"
        />
        {/* Keeps the left (text side) calm and readable; the liquid shows through on the right. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-sk-ink/85 via-sk-ink/40 to-sk-ink/10 min-[810px]:bg-gradient-to-r min-[810px]:from-sk-ink/90 min-[810px]:via-sk-ink/45 min-[810px]:to-transparent"
        />
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-[0.22]" />

        {/* The bottom padding keeps the buttons and the call card clear of the fixed "Ask about Scalr" button. */}
        <div className="flex flex-1 flex-col justify-end gap-10 px-6 pt-[112px] pb-[76px] min-[810px]:flex-row min-[810px]:items-end min-[810px]:justify-between min-[810px]:px-8 min-[810px]:pt-[150px] min-[1200px]:px-12">
          <div className="flex max-w-[760px] flex-col gap-6 min-[810px]:gap-8">
            <motion.ul
              data-sk-reveal=""
              aria-label="Services"
              /* Each dot sits before its item; the list is clipped on the left so a new line never starts with one. */
              className="sk-label -ml-5 flex flex-wrap gap-y-1.5 text-white/75 [clip-path:inset(0_0_0_20px)]"
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.categories }}
            >
              {hero.categories.map((c) => (
                <li key={c} className="relative pl-5 whitespace-nowrap">
                  <span aria-hidden="true" className="absolute top-1/2 left-2 size-1 -translate-y-1/2 rounded-full bg-white/40" />
                  {c}
                </li>
              ))}
            </motion.ul>
            <motion.h1
              id="hero-title"
              data-sk-reveal=""
              className="text-[40px] leading-[1.02] font-semibold tracking-[-0.035em] text-balance min-[810px]:text-[56px] min-[1200px]:text-[72px]"
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.heading }}
            >
              {hero.title}
            </motion.h1>
            <motion.div
              data-sk-reveal=""
              className="flex flex-col gap-8"
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.body }}
            >
              <p className="sk-body-l max-w-[560px] text-white/80">{hero.body}</p>
              <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
                <Button
                  href={hero.primary.href}
                  label={hero.primary.label}
                  variant="light"
                  /* Slightly smaller on the narrowest phones, so the label stays on one line. */
                  className="w-full max-[400px]:gap-3 max-[400px]:text-[13px] min-[480px]:w-fit min-[480px]:min-w-[300px]"
                />
                <Button
                  href={hero.secondary.href}
                  label={hero.secondary.label}
                  className="w-full bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 min-[480px]:w-fit min-[480px]:min-w-[230px]"
                />
              </div>
            </motion.div>
          </div>

          <motion.div
            data-sk-reveal=""
            className="hidden shrink-0 origin-bottom-right min-[810px]:block"
            initial={{ opacity: 0, scale: 0.8, y: 180 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: skEase.card, delay: d.card }}
          >
            <BookCard />
          </motion.div>
        </div>
      </div>
      {/* The reveal header appears once the page scrolls past here. */}
      <div id={NAV_TRIGGER_ID} aria-hidden="true" />
    </section>
  )
}

function BookCard() {
  const c = hero.card
  return (
    <Link
      href={c.href}
      {...(/^https?:/.test(c.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group relative flex h-[132px] w-full min-[810px]:h-[159px] flex-col justify-between rounded-sk-panel bg-white p-4 text-sk-ink transition-colors duration-300 hover:bg-sk-ink hover:text-white focus-visible:bg-sk-ink focus-visible:text-white min-[810px]:w-[260px]"
    >
      <span className="flex items-start justify-between">
        <span
          aria-hidden="true"
          className="flex size-[52px] flex-col items-center justify-center rounded-sk-pill bg-sk-surface leading-none text-sk-ink"
        >
          <span className="text-[20px] font-semibold tracking-[-0.02em]">30</span>
          <span className="sk-label text-[10px]">min</span>
        </span>
        <span aria-hidden="true" className="mt-1 mr-1 size-1.5 rounded-full bg-current" />
      </span>
      <span className="flex items-end justify-between gap-3">
        <span className="sk-body leading-[1.4]">
          <span className="block text-sk-muted transition-colors group-hover:text-sk-muted-dark group-focus-visible:text-sk-muted-dark">
            {c.eyebrow}
          </span>
          <span className="block">{c.title}</span>
        </span>
        <span
          aria-hidden="true"
          className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-sk-pill bg-sk-ink text-white transition-colors group-hover:bg-white group-hover:text-sk-ink group-focus-visible:bg-white group-focus-visible:text-sk-ink"
        >
          <ArrowRight className="size-5 transition-transform duration-[var(--sk-duration-roll)] ease-[var(--sk-ease-spring)] group-hover:translate-x-[30px] group-focus-visible:translate-x-[30px]" />
          <ArrowRight className="absolute size-5 -translate-x-[30px] transition-transform duration-[var(--sk-duration-roll)] ease-[var(--sk-ease-spring)] group-hover:translate-x-0 group-focus-visible:translate-x-0" />
        </span>
      </span>
    </Link>
  )
}
