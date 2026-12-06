"use client"

/**
 * Home hero.
 * - Load: content block and the three image columns fade up 40px (0.6s, Framer ease) via CSS,
 *   so it runs before hydration and without JS. Delays: content 0, col 2 0.2s, cols 1/3 0.4s
 *   (phone: col 1 0.2s).
 * - Desktop only (≥1200px, motion allowed): as the page scrolls, the content moves at 0.5×
 *   scroll, scales 1 → 0.5 and fades out over the first 805px; image column 2 drifts at
 *   −0.1× scroll. Scroll is spring-smoothed.
 */
import Image from "next/image"
import { useEffect } from "react"
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react"

import { hero } from "@/content/v3/home"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { TrendUpIcon } from "../icons"
import { lxTransition, useIsDesktop, useLxReducedMotion } from "../motion"

const FADE_DISTANCE = 805

export function Hero() {
  const isDesktop = useIsDesktop()
  const reduced = useLxReducedMotion()
  const enabled = isDesktop && !reduced

  const { scrollY } = useScroll()
  const smooth = useSpring(scrollY, lxTransition.scrollSpring)
  const on = useMotionValue(0)
  useEffect(() => {
    on.set(enabled ? 1 : 0)
  }, [enabled, on])

  // useTransform(fn) tracks the motion values read on its first run, so read both every time.
  const progress = useTransform(() => {
    const y = smooth.get()
    return on.get() ? y : 0
  })
  const contentY = useTransform(progress, (y) => y * 0.5)
  const contentScale = useTransform(progress, [0, FADE_DISTANCE], [1, 0.5])
  const contentOpacity = useTransform(progress, [0, FADE_DISTANCE], [1, 0])
  const column2Y = useTransform(progress, (y) => y * -0.1)

  return (
    <section
      aria-labelledby="lx-hero-title"
      className="flex flex-col items-center gap-[60px] overflow-hidden px-5 pt-[120px] pb-[120px] min-[1200px]:px-10 min-[1200px]:pt-[180px] min-[1200px]:pb-[100px]"
    >
      <motion.div
        className="w-full max-w-[1440px] origin-center"
        style={{ y: contentY, scale: contentScale, opacity: contentOpacity }}
      >
        <div className="lx-appear flex flex-col items-center gap-10">
          <div className="flex flex-col items-center gap-7 text-center min-[1200px]:gap-8">
            <p className="flex items-center gap-2 rounded-lx-pill bg-lx-surface px-3 py-1.5 text-[16px] leading-[1.4] font-medium text-lx-accent shadow-[var(--lx-shadow-tag)] min-[1200px]:text-[18px]">
              <span>{hero.tag}</span>
              <TrendUpIcon size={24} />
            </p>
            <div className="flex flex-col items-center gap-4 min-[1200px]:gap-5">
              <h1 id="lx-hero-title" className="lx-display max-w-[1200px] text-lx-text">
                {hero.title}
              </h1>
              <p className="lx-lead max-w-[720px] text-lx-muted">{hero.lead}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button label={hero.primary.label} href={hero.primary.href} variant="primary" />
            <Button label={hero.secondary.label} href={hero.secondary.href} variant="secondary" />
          </div>
        </div>
      </motion.div>

      <div className="flex w-full max-w-[1360px] gap-3">
        {hero.columns.map((column, ci) => {
          const desktopOnly = ci > 0
          return (
            <motion.div
              key={ci}
              className={cn(
                "flex-1",
                desktopOnly && "hidden min-[1200px]:block",
                ci === 1 && "min-[1200px]:pt-[100px]"
              )}
              style={ci === 1 ? { y: column2Y } : undefined}
            >
              <div
                className={cn(
                  "lx-appear flex flex-col gap-3",
                  ci === 0 && "[--lx-appear-delay:0.2s] min-[810px]:[--lx-appear-delay:0.4s]",
                  ci === 1 && "[--lx-appear-delay:0.2s]",
                  ci === 2 && "[--lx-appear-delay:0.4s]"
                )}
              >
                {column.map((img, ii) => (
                  <div
                    key={img.src}
                    className={cn(
                      "relative aspect-[350/479] overflow-hidden rounded-[24px] min-[1200px]:aspect-[445/609]",
                      ci === 0 && ii > 0 && "hidden min-[1200px]:block"
                    )}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes={ci === 0 && ii === 0 ? "(min-width: 1200px) 445px, calc(100vw - 40px)" : "445px"}
                      // LCP image preloads; the rest stay lazy (hidden ones on phones never load).
                      {...(ci === 0 && ii === 0 ? { preload: true } : { loading: "lazy" as const })}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
