// Shiny Text from Blank by Craftwork
// Copyright (c) 2026 Craftwork. Craftwork License, use in your projects, no resale: https://craftwork.design/license#components
// Source: https://github.com/craftwork-design/blank-new (f6d6614), via craftwork.design

// Adapted from Magic UI (MIT, © Magic UI) — https://magicui.design/docs/components/animated-shiny-text
"use client"

/**
 * Text in a base colour with a highlight that sweeps across it. Adapted for v3 (Luxina):
 * colours come from `--shiny-base` / `--shiny-highlight` (set per tone by the caller), and
 * reduced motion uses the v3 hydration-safe hook. The sweep pauses off screen; with reduced
 * motion the text stays in the base colour. The base colour alone must meet text contrast.
 */
import * as React from "react"
import { motion, useInView, type HTMLMotionProps } from "motion/react"

import { cn } from "@/lib/utils"

import { useLxReducedMotion } from "./motion"

export function ShinyText({
  duration = 2.5,
  repeatDelay = 1,
  spread = 2,
  className,
  style,
  children,
  ...props
}: Omit<HTMLMotionProps<"span">, "children"> & {
  children?: React.ReactNode
  /** Seconds for one sweep. */
  duration?: number
  /** Seconds between sweeps. */
  repeatDelay?: number
  /** Half-width of the highlight, in px per character of text. */
  spread?: number
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref)
  const reduceMotion = useLxReducedMotion()
  const animate = inView && !reduceMotion
  const length = typeof children === "string" ? children.length : 12
  const highlight = `${Math.min(length * spread, 240)}px`

  return (
    <motion.span
      ref={ref}
      data-slot="shiny-text"
      className={cn("inline-block bg-size-[250%_100%,auto] bg-clip-text bg-no-repeat text-transparent", className)}
      style={
        {
          "--shiny-spread": highlight,
          backgroundImage:
            "linear-gradient(90deg, transparent calc(50% - var(--shiny-spread)), var(--shiny-highlight), transparent calc(50% + var(--shiny-spread))), linear-gradient(var(--shiny-base), var(--shiny-base))",
          ...style,
        } as React.CSSProperties
      }
      initial={{ backgroundPosition: "100% center" }}
      animate={{ backgroundPosition: animate ? "0% center" : "100% center" }}
      transition={animate ? { duration, repeat: Infinity, repeatDelay, ease: "linear" } : { duration: 0 }}
      {...props}
    >
      {children}
    </motion.span>
  )
}
