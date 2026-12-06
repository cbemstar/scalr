"use client"

/**
 * Centred listing hero (/v3/projects, /v3/article): H1 + lead.
 * - Load: content fades up 40px (CSS `.lx-appear`, runs before hydration and without JS).
 * - Desktop only (≥1200px, motion allowed): the block moves at 0.5× scroll, scales 1 → `minScale`
 *   and fades out over `distance` px (reference §4.2: projects 0.8 / 753px, articles 0.5 / 773px).
 *   Spring-smoothed, same constants as the home hero.
 */
import { useEffect } from "react"
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react"

import { lxTransition, useIsDesktop, useLxReducedMotion } from "../motion"

type Props = {
  id: string
  title: string
  lead: string
  /** Max width of the text block in px (reference: projects 600, articles 800). */
  maxWidth: number
  minScale: number
  distance: number
}

export function ScrollHero({ id, title, lead, maxWidth, minScale, distance }: Props) {
  const isDesktop = useIsDesktop()
  const reduced = useLxReducedMotion()
  const enabled = isDesktop && !reduced

  const { scrollY } = useScroll()
  const smooth = useSpring(scrollY, lxTransition.scrollSpring)
  const on = useMotionValue(0)
  useEffect(() => {
    on.set(enabled ? 1 : 0)
  }, [enabled, on])

  // Read both values every run so useTransform tracks them.
  const progress = useTransform(() => {
    const y = smooth.get()
    return on.get() ? Math.max(y, 0) : 0
  })
  const y = useTransform(progress, (v) => v * 0.5)
  const scale = useTransform(progress, [0, distance], [1, minScale])
  const opacity = useTransform(progress, [0, distance], [1, 0])

  return (
    <header className="flex flex-col items-center px-5 pt-[120px] pb-[80px] min-[1200px]:px-10 min-[1200px]:pt-[180px] min-[1200px]:pb-[160px]">
      <motion.div className="w-full origin-center" style={{ maxWidth, y, scale, opacity }}>
        <div className="lx-appear flex flex-col items-center gap-4 text-center min-[1200px]:gap-5">
          <h1 id={id} className="lx-display text-lx-text">
            {title}
          </h1>
          <p className="lx-lead text-lx-muted">{lead}</p>
        </div>
      </motion.div>
    </header>
  )
}
