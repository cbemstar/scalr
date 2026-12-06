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

  // Before the counter is seen, park it at 0 (client only — the SSR markup keeps the final value).
  useEffect(() => {
    if (reduced || started.current || inView || !numberRef.current) return
    numberRef.current.textContent = format(0, decimals)
  }, [reduced, inView, decimals])

  useEffect(() => {
    if (reduced || !inView || started.current) return
    started.current = true
    const controls = animate(0, value, {
      duration: lxDuration.count,
      ease: lxEaseCount,
      onUpdate: (v) => {
        if (numberRef.current) numberRef.current.textContent = format(v, decimals)
      },
    })
    return () => controls.stop()
  }, [inView, reduced, value, decimals])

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
