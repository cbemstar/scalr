"use client"

/**
 * 1. Hero: an 8px-inset card (r32) over the Fluid Motion liquid field (components/ui/webgl-liquid,
 * in the Scalr navy ramp), brightest on the right. Text sits bottom-left: services eyebrow, the h1,
 * body, two CTAs and a line on what the call is.
 *
 * Height: the card fills the viewport (100svh − the 8px inset).
 *
 * Entrance (spec §d): eyebrow/h1 y −60 (spring 121/27/.3), body y −40. The liquid wipes in from the left as the heading lands. Delays wait for the
 * preloader when it plays, otherwise start at once.
 */
import { useState } from "react"
import { motion } from "motion/react"

import { WebGLLiquid } from "@/components/ui/webgl-liquid"
import { hero } from "@/content/v4/home"

import { Button } from "../button"
import { NAV_TRIGGER_ID } from "../header"
import { heroDelays, skSpring } from "../motion"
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

        {/* The bottom padding keeps the buttons clear of the fixed "Ask about Scalr" button. */}
        <div className="flex flex-1 flex-col justify-end px-6 pt-[112px] pb-[76px] min-[810px]:px-8 min-[810px]:pt-[150px] min-[1200px]:px-12">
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
                  className="w-full min-[480px]:w-fit min-[480px]:min-w-[300px]"
                />
                <Button
                  href={hero.secondary.href}
                  label={hero.secondary.label}
                  className="w-full bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 min-[480px]:w-fit min-[480px]:min-w-[230px]"
                />
              </div>
              <p className="sk-small -mt-4 text-white/75">{hero.note}</p>
            </motion.div>
          </div>
        </div>
      </div>
      {/* The reveal header appears once the page scrolls past here. */}
      <div id={NAV_TRIGGER_ID} aria-hidden="true" />
    </section>
  )
}
