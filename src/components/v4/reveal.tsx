"use client"

/**
 * Standard in-view reveal: opacity 0→1, y 40→0, spring bounce .1 / 1.2s, plays once when ~15%
 * of the element is visible. `MotionConfig reducedMotion="user"` (layout) drops the y move.
 *
 * No-JS safety: the server renders the hidden start state with `data-sk-reveal`; a <noscript>
 * style in the v4 layout forces those elements visible, so content never depends on JS.
 */
import { motion, type HTMLMotionProps } from "motion/react"

import { skSpring, skTiming } from "./motion"

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number
  /** Start offset; negative comes from above (STORCK top bars use -40). */
  y?: number
  /** Opacity-only reveal (STORCK social proof). */
  fade?: boolean
  as?: "div" | "li" | "section" | "article"
}

export function Reveal({
  delay = skTiming.revealDelay,
  y = skTiming.revealDistance,
  fade = false,
  as = "div",
  transition,
  children,
  ...rest
}: RevealProps) {
  const Tag = motion[as] as typeof motion.div
  return (
    <Tag
      data-sk-reveal=""
      initial={{ opacity: 0, y: fade ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: skTiming.revealAmount }}
      transition={{ ...skSpring.reveal, delay, ...transition }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/**
 * Horizontal slide-in (STORCK “72% Clients Return” graphic): x −360 → 0, spring bounce .2 /
 * .4s after .75s; replays every time it enters view.
 */
export function SlideIn({
  children,
  className,
  from = -360,
  delay = 0.75,
}: {
  children: React.ReactNode
  className?: string
  from?: number
  delay?: number
}) {
  return (
    <motion.div
      data-sk-reveal=""
      className={className}
      initial={{ x: from, opacity: 0 }}
      whileInView={{ x: 0, opacity: 1 }}
      viewport={{ once: false, amount: 0.5 }}
      transition={{ ...skSpring.ui, delay }}
    >
      {children}
    </motion.div>
  )
}
