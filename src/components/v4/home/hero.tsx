"use client"

/**
 * 1. Hero (STORCK “Design Studio”): 8px-inset card (r32) over the live wave-gradient, an ink
 * overlay with 5px backdrop blur and grain. A fit-to-width “Scalr” with the service categories
 * beside it; the h1 + body bottom-left and the book-a-call card bottom-right.
 *
 * Height: the card fills the viewport (100svh − the 8px inset). The fit-to-width word is also
 * capped by viewport height (--hero-word-max) so wide, short screens don’t push it taller.
 *
 * Entrance (spec §d): word y −60 (spring 121/27/.3), categories y −60, body y −40, card scale .8
 * + y 180 (1s tween). Delays wait for the preloader when it plays, otherwise start at once.
 */
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { motion } from "motion/react"

import { hero } from "@/content/v4/home"

import { FitText } from "../fit-text"
import { NAV_TRIGGER_ID } from "../header"
import { ArrowRight } from "../icons"
import { heroDelays, skEase, skSpring } from "../motion"
import { isPreloading } from "../preloader"
import { WaveGradient } from "../wave-gradient"

export function Hero() {
  const [d] = useState(() => (isPreloading() ? heroDelays.withPreloader : heroDelays.direct))

  return (
    <section aria-labelledby="hero-title" className="p-2">
      <div className="sk-on-dark relative isolate flex min-h-[calc(100svh-16px)] [--hero-word-max:max(96px,calc(100svh-610px))] min-[810px]:[--hero-word-max:max(120px,calc(100svh-500px))] min-[1200px]:[--hero-word-max:max(160px,calc(100svh-440px))] flex-col overflow-hidden rounded-sk-hero bg-sk-ink text-white">
        <WaveGradient className="-z-20" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-sk-ink/40 backdrop-blur-[5px]" />
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-[0.28]" />

        <div className="flex flex-1 flex-col gap-8 px-6 pt-[104px] pb-6 min-[810px]:gap-10 min-[810px]:px-8 min-[810px]:pt-[150px] min-[810px]:pb-8 min-[1200px]:px-8 min-[1200px]:pb-8">
          {/* Word + categories */}
          <div className="flex flex-1 flex-col justify-center gap-6 min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:gap-16">
            <motion.div
              data-sk-reveal=""
              className="min-w-0 flex-1"
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.heading }}
            >
              <FitText
                aria-hidden="true"
                estimate={2.55}
                max="var(--hero-word-max)"
                className="font-bold tracking-[-0.06em] leading-[1] text-white/90 mix-blend-plus-lighter"
              >
                {hero.word}
              </FitText>
            </motion.div>
            <motion.ul
              data-sk-reveal=""
              aria-label="Services"
              className="flex flex-wrap gap-x-5 gap-y-1 text-[16px] leading-[1.6] font-medium min-[810px]:text-[18px] min-[1200px]:flex-col min-[1200px]:gap-y-1.5 min-[1200px]:pr-2"
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.categories }}
            >
              {hero.categories.map((c) => (
                <li key={c} className="whitespace-nowrap">
                  {c}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* h1 + body, book card */}
          <div className="flex flex-col gap-8 min-[810px]:flex-row min-[810px]:items-end min-[810px]:justify-between">
            <motion.div
              data-sk-reveal=""
              className="flex max-w-[480px] flex-col gap-4"
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...skSpring.hero, delay: d.body }}
            >
              <h1 id="hero-title" className="sk-h4 min-[1200px]:text-[32px]">
                {hero.title}
              </h1>
              <p className="sk-body-l indent-10 text-white/90">{hero.body}</p>
            </motion.div>

            <motion.div
              data-sk-reveal=""
              className="origin-bottom-right"
              initial={{ opacity: 0, scale: 0.8, y: 180 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, ease: skEase.card, delay: d.card }}
            >
              <BookCard />
            </motion.div>
          </div>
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
      className="group relative flex h-[132px] w-full min-[810px]:h-[159px] flex-col justify-between rounded-sk-panel bg-white p-4 text-sk-ink transition-colors duration-300 hover:bg-sk-ink hover:text-white focus-visible:bg-sk-ink focus-visible:text-white min-[810px]:w-[260px]"
    >
      <span className="flex items-start justify-between">
        <Image
          src={c.image.src}
          alt=""
          width={52}
          height={52}
          sizes="52px"
          className="size-[52px] rounded-sk-pill object-cover"
        />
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
