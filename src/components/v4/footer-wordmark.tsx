"use client"

/**
 * Footer wordmark: capped at 200px tall type (Karan found the full-width STORCK version too big)
 * and settles as it scrolls in — opacity 0→1, scale 1.06→1, y −25%→0. Reduced motion: static.
 */
import { useRef } from "react"
import { motion, useScroll, useSpring, useTransform } from "motion/react"

import { v4Brand } from "@/content/v4/site"

import { FitText } from "./fit-text"
import { useSkReducedMotion } from "./motion"

export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useSkReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const p = useSpring(scrollYProgress, { stiffness: 300, damping: 40, restDelta: 0.001 })
  const opacity = useTransform(p, [0, 1], [0, 1])
  const scale = useTransform(p, [0, 1], [1.06, 1])
  const y = useTransform(p, [0, 1], ["-25%", "0%"])

  return (
    // pointer-events-none: while it slides up into place the wordmark overlaps the last footer
    // links (Contact), and it must never take their hover or clicks.
    <div ref={ref} aria-hidden="true" className="pointer-events-none relative pt-10 pb-6 select-none min-[1200px]:pt-14 min-[1200px]:pb-8">
      <motion.div data-sk-parallax="" style={reduced ? undefined : { opacity, scale, y }} className="origin-bottom-left">
        <FitText className="font-logo leading-[0.8] tracking-tight text-sk-ink" estimate={2.6} max="clamp(72px, 14vw, 200px)">
          {v4Brand.name}
        </FitText>
      </motion.div>
    </div>
  )
}
