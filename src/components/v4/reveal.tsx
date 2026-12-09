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

/**
 * Word-by-word heading reveal (STORCK Contact H1 is split into per-word spans): each word
 * rises 40px and fades in, staggered, once the heading is ~15% in view. Words are inline-block
 * spans separated by real spaces, so the heading reads and wraps normally (and the text-indent
 * still applies). Server-rendered; the no-JS style shows the words at rest.
 */
export function WordReveal({
  text,
  as: Tag = "h1",
  className,
  id,
  delay = 0.1,
  stagger = 0.06,
}: {
  text: string
  as?: "h1" | "h2"
  className?: string
  id?: string
  delay?: number
  stagger?: number
}) {
  const words = text.split(/\s+/)
  const M = motion[Tag] as typeof motion.h1
  return (
    <M
      id={id}
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: skTiming.revealAmount }}
    >
      {words.map((w, i) => (
        <span key={i}>
          <motion.span
            data-sk-reveal=""
            className="inline-block indent-0"
            variants={{
              hidden: { opacity: 0, y: skTiming.revealDistance },
              shown: { opacity: 1, y: 0, transition: { ...skSpring.reveal, delay: delay + i * stagger } },
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </M>
  )
}
