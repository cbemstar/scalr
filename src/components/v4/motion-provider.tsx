"use client"

/**
 * Wraps v4 in `MotionConfig reducedMotion="user"`: under prefers-reduced-motion, motion/react
 * skips transform animations (reveals become fades) while opacity still animates.
 */
import { MotionConfig } from "motion/react"

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
