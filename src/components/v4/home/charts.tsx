"use client"

/**
 * Decorative charts for “How it works” (STORCK case-study cards). They draw in when in view
 * (motion `whileInView`); they carry no data, so they are aria-hidden and the cards say so.
 */
import { motion } from "motion/react"

import { skSpring } from "../motion"

const once = { once: true, amount: 0.4 } as const

/** Stacked triangles (STORCK bubble card) — opportunity tiers, darkest first. */
export function TierTriangles({ tiers }: { tiers: readonly string[] }) {
  const shades = ["bg-sk-ink text-white", "bg-sk-stone text-sk-ink", "bg-sk-line text-sk-ink"]
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-1.5">
      {tiers.map((tier, i) => (
        <motion.div
          key={tier}
          data-sk-reveal=""
          className="flex flex-col items-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={once}
          transition={{ ...skSpring.ui, delay: 0.2 + i * 0.15 }}
        >
          <span
            className={`flex h-10 w-20 items-end justify-center pb-1 [clip-path:polygon(50%_0,100%_100%,0_100%)] ${shades[i]}`}
          />
          <span className="sk-label mt-1.5 text-sk-muted">{tier}</span>
        </motion.div>
      ))}
    </div>
  )
}

/** Dot grid (STORCK “Page speed”): 4 rows of dots that fill in, left to right. */
export function DotChart() {
  const cols = 15
  const rows = 4
  return (
    <div aria-hidden="true" className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: rows * cols }, (_, k) => {
        const c = k % cols
        const r = Math.floor(k / cols)
        const filled = c < 8 + r * 2
        return (
          <motion.span
            key={k}
            data-sk-reveal=""
            className={`aspect-square rounded-full ${filled ? "bg-sk-ink" : "bg-sk-line"}`}
            initial={{ opacity: 0, scale: 0.4 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={once}
            transition={{ duration: 0.3, delay: c * 0.03 + r * 0.05 }}
          />
        )
      })}
    </div>
  )
}

/** Rising line (STORCK “User retention”). */
export function LineChart() {
  return (
    <svg aria-hidden="true" viewBox="0 0 264 90" className="h-auto w-full" fill="none">
      <path d="M0 89.5h264" stroke="var(--sk-line)" />
      <motion.path
        data-sk-draw=""
        d="M2 80 C 40 78, 52 60, 84 62 S 130 40, 160 44 S 214 14, 262 8"
        stroke="var(--sk-ink)"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={once}
        transition={{ duration: 1.2, ease: [0.44, 0, 0.56, 1], delay: 0.2 }}
      />
    </svg>
  )
}
