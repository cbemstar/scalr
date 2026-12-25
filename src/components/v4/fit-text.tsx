"use client"

/**
 * Fit-to-width text (STORCK hero word and giant section titles).
 *
 * Font size = container width × ratio. The server renders an estimated ratio (container query
 * units, so it is right-sized without JS); after hydration the real ratio is measured once per
 * font load and the text fills its box exactly.
 */
import { useLayoutEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

type FitTextProps = {
  children: string
  className?: string
  /** Estimated em-width of the string (≈ 0.6 × characters for Plus Jakarta Sans). */
  estimate?: number
  /** Element for the text (decorative words render a <span aria-hidden>). */
  as?: "h1" | "h2" | "p" | "span"
  /** Cap the font size: a number in px, or any CSS length (e.g. a viewport-height calc). */
  max?: number | string
} & Omit<React.HTMLAttributes<HTMLElement>, "children">

const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect

export function FitText({ children, className, estimate, as = "span", max, style, ...rest }: FitTextProps) {
  const ref = useRef<HTMLElement>(null)
  const [ratio, setRatio] = useState(() => 1 / (estimate ?? children.length * 0.6))

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let cancelled = false
    const measure = () => {
      // Measure the string at 100px in this element's font, then derive em-width.
      const probe = document.createElement("span")
      const cs = getComputedStyle(el)
      probe.textContent = children
      probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;font-family:${cs.fontFamily};font-weight:${cs.fontWeight};letter-spacing:${(parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize)) * 100 || 0}px;`
      document.body.appendChild(probe)
      const w = probe.getBoundingClientRect().width / 100
      probe.remove()
      if (!cancelled && w > 0) setRatio(1 / w)
    }
    measure()
    document.fonts?.ready.then(measure)
    return () => {
      cancelled = true
    }
  }, [children])

  const Tag = as as "span"
  const size = `${(ratio * 100).toFixed(3)}cqw`
  return (
    <div className="w-full [container-type:inline-size]">
      <Tag
        ref={ref as React.Ref<HTMLSpanElement>}
        className={cn("block", className)}
        // Inline, because the site-wide `text-wrap: balance` on headings would let the word wrap again.
        style={{ whiteSpace: "nowrap", fontSize: max != null ? `min(${size}, ${typeof max === "number" ? `${max}px` : max})` : size, ...style }}
        {...rest}
      >
        {children}
      </Tag>
    </div>
  )
}
