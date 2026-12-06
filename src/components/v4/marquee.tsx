"use client"

/**
 * Logo/tool marquee (STORCK): items 128px apart scroll left at 50px/s, no hover pause, with an
 * edge fade mask. The list is rendered twice (second copy aria-hidden) and the track moves by
 * half its width, so the loop is seamless. Speed is kept at 50px/s whatever the content width.
 * Reduced motion: the track stands still (CSS) and wraps.
 */
import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { skTiming } from "./motion"

export function Marquee({
  items,
  className,
  itemClassName,
  label,
}: {
  items: readonly string[]
  className?: string
  itemClassName?: string
  /** Accessible name for the list. */
  label: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const set = () => {
      const half = el.scrollWidth / 2
      el.style.setProperty("--sk-marquee-duration", `${half / skTiming.marqueePxPerSecond}s`)
    }
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const list = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : label}
      className="flex shrink-0 items-center gap-16 pr-16 min-[810px]:gap-32 min-[810px]:pr-32"
    >
      {items.map((item) => (
        <li key={item} className={cn("whitespace-nowrap", itemClassName)}>
          {item}
        </li>
      ))}
    </ul>
  )

  return (
    <div className={cn("sk-marquee-mask overflow-hidden", className)}>
      <div ref={trackRef} className="sk-marquee-track flex w-max">
        {list(false)}
        {list(true)}
      </div>
    </div>
  )
}
