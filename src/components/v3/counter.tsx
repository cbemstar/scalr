"use client"

/**
 * Number that counts 0 → value once, when 15% of it scrolls into view (~1s, strong ease-out).
 * SSR/no-JS/reduced motion render the final value. An invisible copy of the final value
 * reserves the width, so nothing reflows while counting; screen readers get the final text.
 */
import { useEffect, useRef } from "react"
import { animate, useInView } from "motion/react"

import { cn } from "@/lib/utils"

import { lxDuration, lxEaseCount, useLxReducedMotion } from "./motion"

type CounterProps = {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}

const format = (n: number, decimals: number) =>
  n.toLocaleString("en-NZ", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

export function Counter({ value, decimals = 0, prefix = "", suffix = "", className }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const numberRef = useRef<HTMLSpanElement>(null)
  const reduced = useLxReducedMotion()
  const inView = useInView(ref, { once: true, amount: 0.15 })
  const started = useRef(false)
  const finalText = format(value, decimals)

  useEffect(() => {
    const el = numberRef.current
    if (!el) return
    // Reduced motion (which can resolve after hydration): always show the final value.
    if (reduced) {
      el.textContent = finalText
      return
    }
    if (started.current) return
    // Not seen yet: park at 0 (client only — SSR markup keeps the final value).
    if (!inView) {
      el.textContent = format(0, decimals)
      return
    }
    started.current = true
    const controls = animate(0, value, {
      duration: lxDuration.count,
      ease: lxEaseCount,
      onUpdate: (v) => {
        el.textContent = format(v, decimals)
      },
      onComplete: () => {
        el.textContent = finalText
      },
    })
    return () => {
      // Interrupted (dev double-invoke, prop change): allow a clean restart.
      if (el.textContent !== finalText) started.current = false
      controls.stop()
    }
  }, [inView, reduced, value, decimals, finalText])

  return (
    <span ref={ref} className={cn("relative inline-grid tabular-nums", className)}>
      <span className="sr-only">{`${prefix}${finalText}${suffix}`}</span>
      {/* Sizing copy */}
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
        {prefix}
        {finalText}
        {suffix}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 whitespace-nowrap text-center">
        {prefix}
        <span ref={numberRef}>{finalText}</span>
        {suffix}
      </span>
    </span>
  )
}
