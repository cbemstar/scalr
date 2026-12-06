"use client"

/**
 * Scroll-linked image zoom (reference §4.5): the image layer inside an overflow-hidden rounded
 * container scales up and drifts up as the window scrolls. Spring-smoothed like the hero.
 * Transform only; off under reduced motion. Active at all widths (as the reference).
 *
 * `rate`: scale added per px of scroll · `shift`: px moved up per px of scroll ·
 * `maxScale` / `maxShift`: caps (omit for unbounded).
 */
import { motion, useScroll, useSpring, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

import { lxTransition, useLxReducedMotion } from "./motion"

type ScrollZoomProps = {
  rate: number
  shift: number
  maxScale?: number
  maxShift?: number
  className?: string
  children: React.ReactNode
}

export function ScrollZoom({ rate, shift, maxScale = Infinity, maxShift = Infinity, className, children }: ScrollZoomProps) {
  const reduced = useLxReducedMotion()
  const { scrollY } = useScroll()
  const smooth = useSpring(scrollY, lxTransition.scrollSpring)
  const scale = useTransform(smooth, (y) => (reduced ? 1 : Math.min(1 + Math.max(y, 0) * rate, maxScale)))
  const y = useTransform(smooth, (v) => (reduced ? 0 : -Math.min(Math.max(v, 0) * shift, maxShift)))

  return (
    <motion.div aria-hidden="true" className={cn("absolute inset-0 will-change-transform", className)} style={{ scale, y }}>
      {children}
    </motion.div>
  )
}
