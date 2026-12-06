"use client"

/**
 * Infinite marquee: 50px/s to the left, eases to 25px/s on hover (~0.5s), edge-faded.
 * Runs only while on screen; under reduced motion it renders a static row.
 * The first copy of the items is the accessible list; repeats are aria-hidden.
 */
import { useEffect, useRef, useState } from "react"
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
} from "motion/react"

import { cn } from "@/lib/utils"

import { useLxReducedMotion } from "./motion"

type MarqueeProps = {
  children: React.ReactNode
  /** px per second */
  speed?: number
  hoverSpeed?: number
  gap?: number
  /** How many copies of the set to render (enough to cover the viewport twice). */
  copies?: number
  label?: string
  className?: string
}

export function Marquee({
  children,
  speed = 50,
  hoverSpeed = 25,
  gap = 16,
  copies = 3,
  label,
  className,
}: MarqueeProps) {
  const reduced = useLxReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const setRef = useRef<HTMLUListElement>(null)
  const inView = useInView(rootRef, { margin: "100px" })
  const x = useMotionValue(0)
  const velocity = useMotionValue(speed)
  const [period, setPeriod] = useState(0)

  // One period = width of one set + the gap before the next copy.
  useEffect(() => {
    const el = setRef.current
    if (!el) return
    const measure = () => setPeriod(el.offsetWidth + gap)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [gap])

  useAnimationFrame((_, delta) => {
    if (reduced || !inView || period === 0) return
    let next = x.get() - (velocity.get() * delta) / 1000
    if (next <= -period) next += period
    x.set(next)
  })

  const slowTo = (target: number) => {
    if (reduced) return
    animate(velocity, target, { duration: 0.5, ease: "easeInOut" })
  }

  return (
    <div
      ref={rootRef}
      className={cn("lx-marquee-mask w-full overflow-hidden", className)}
      onPointerEnter={() => slowTo(hoverSpeed)}
      onPointerLeave={() => slowTo(speed)}
    >
      <motion.div
        className={cn("flex w-max", reduced && "mx-auto")}
        style={{ x: reduced ? 0 : x, gap }}
      >
        {Array.from({ length: reduced ? 1 : copies }, (_, i) => (
          <ul
            key={i}
            ref={i === 0 ? setRef : undefined}
            aria-label={i === 0 ? label : undefined}
            aria-hidden={i === 0 ? undefined : true}
            className="flex shrink-0"
            style={{ gap }}
          >
            {children}
          </ul>
        ))}
      </motion.div>
    </div>
  )
}
