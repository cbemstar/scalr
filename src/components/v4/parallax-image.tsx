"use client"

/**
 * Scroll-linked image (STORCK project, blog, team and CTA images). Inside an overflow-hidden
 * frame the image settles from scale `from.scale` / y `from.y` / opacity `from.opacity` to rest
 * as the frame scrolls from entering the viewport to its bottom edge reaching the viewport
 * bottom: p = clamp((scrollY + vh − top) / height).
 *
 * Only transform/opacity animate. Reduced motion (or no JS) shows the image at rest.
 */
import Image, { type ImageProps } from "next/image"
import { useRef } from "react"
import { motion, useScroll, useSpring, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

import { useSkReducedMotion } from "./motion"

type ParallaxImageProps = Omit<ImageProps, "fill"> & {
  /** Classes on the overflow-hidden frame (size, radius). */
  frameClassName?: string
  /** Inline styles on the frame (e.g. a per-image background colour). */
  frameStyle?: React.CSSProperties
  /** Extra classes on the moving layer (e.g. hover zoom). */
  layerClassName?: string
  from?: { scale?: number; y?: string | number; opacity?: number }
  children?: React.ReactNode
}

export function ParallaxImage({
  frameClassName,
  frameStyle,
  layerClassName,
  className,
  from = { scale: 1.2, y: "-8%", opacity: 0.5 },
  children,
  alt,
  ...image
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useSkReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const p = useSpring(scrollYProgress, { stiffness: 300, damping: 40, restDelta: 0.001 })
  const scale = useTransform(p, [0, 1], [from.scale ?? 1, 1])
  const y = useTransform(p, [0, 1], [from.y ?? 0, typeof from.y === "string" ? "0%" : 0])
  const opacity = useTransform(p, [0, 1], [from.opacity ?? 1, 1])

  return (
    <div ref={ref} className={cn("relative overflow-hidden", frameClassName)} style={frameStyle}>
      <motion.div
        data-sk-parallax=""
        className={cn("absolute inset-0", layerClassName)}
        style={reduced ? undefined : { scale, y, opacity }}
      >
        <Image alt={alt} fill className={cn("object-cover", className)} {...image} />
      </motion.div>
      {children}
    </div>
  )
}
