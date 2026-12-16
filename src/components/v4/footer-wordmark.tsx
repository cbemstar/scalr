"use client"

/**
 * Giant footer wordmark (STORCK): fits the 1408px content width and settles as it scrolls in —
 * opacity 0→1, scale 1.2→1, y −65%→0 (≈ −280px on desktop; scroll-linked). Reduced motion: static.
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
  const scale = useTransform(p, [0, 1], [1.2, 1])
  // Proportional (≈ −280px on desktop) so the small phone wordmark doesn't slide over the links above.
  const y = useTransform(p, [0, 1], ["-65%", "0%"])

  return (
    // pointer-events-none: while it slides up into place the wordmark overlaps the last footer
    // links (Contact), and it must never take their hover or clicks.
    <div ref={ref} aria-hidden="true" className="pointer-events-none relative py-10 select-none min-[1200px]:py-16">
      <motion.div data-sk-parallax="" style={reduced ? undefined : { opacity, scale, y }} className="origin-bottom">
        <FitText className="font-logo leading-[0.8] tracking-tight text-sk-ink" estimate={2.6}>
          {v4Brand.name}
        </FitText>
      </motion.div>
    </div>
  )
}
