"use client"

// Animated Beam from Magic UI by Dillion Verma
// Copyright (c) Magic UI. Licensed under MIT: https://github.com/magicuidesign/magicui/blob/main/LICENSE.md
// Source: https://github.com/magicuidesign/magicui (d7207e5), via craftwork.design
//
// Scalr v4 changes: STORCK token defaults (sk-note → sk-paper beam on a dark panel), a
// `vertical` option that runs the gradient along y (stacked phone layout), and reduced motion:
// with `prefers-reduced-motion` the beam is drawn as a static, brighter line with no travel.
import { useEffect, useId, useState, type RefObject } from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

import { useSkReducedMotion } from "../motion"

export interface AnimatedBeamProps {
  className?: string
  containerRef: RefObject<HTMLElement | null> // Container ref
  fromRef: RefObject<HTMLElement | null>
  toRef: RefObject<HTMLElement | null>
  curvature?: number
  reverse?: boolean
  /** Run the travelling gradient along the y axis (top → bottom). */
  vertical?: boolean
  pathColor?: string
  pathWidth?: number
  pathOpacity?: number
  gradientStartColor?: string
  gradientStopColor?: string
  delay?: number
  duration?: number
  repeat?: number
  repeatDelay?: number
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
}

export const AnimatedBeam: React.FC<AnimatedBeamProps> = ({
  className,
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false, // Include the reverse prop
  vertical = false,
  duration = 5,
  delay = 0,
  // Token values (SVG presentation attributes can't read CSS variables reliably):
  // --sk-muted-dark, --sk-note, --sk-paper.
  pathColor = "#9a9a9a",
  pathWidth = 2,
  pathOpacity = 0.25,
  gradientStartColor = "#fdebb4",
  gradientStopColor = "#f6f6f6",
  repeat = Infinity,
  repeatDelay = 0,
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
}) => {
  const id = useId()
  const reduced = useSkReducedMotion()
  const [pathD, setPathD] = useState("")
  const [svgDimensions, setSvgDimensions] = useState({ width: 0, height: 0 })

  // Calculate the gradient coordinates based on the reverse prop
  const travel = reverse ? { a: ["90%", "-10%"], b: ["100%", "0%"] } : { a: ["10%", "110%"], b: ["0%", "100%"] }
  const still = ["0%", "0%"]
  const gradientCoordinates = vertical
    ? { x1: still, x2: still, y1: travel.a, y2: travel.b }
    : { x1: travel.a, x2: travel.b, y1: still, y2: still }

  useEffect(() => {
    const updatePath = () => {
      if (containerRef.current && fromRef.current && toRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect()
        const rectA = fromRef.current.getBoundingClientRect()
        const rectB = toRef.current.getBoundingClientRect()

        const svgWidth = containerRect.width
        const svgHeight = containerRect.height
        setSvgDimensions({ width: svgWidth, height: svgHeight })

        const startX = rectA.left - containerRect.left + rectA.width / 2 + startXOffset
        const startY = rectA.top - containerRect.top + rectA.height / 2 + startYOffset
        const endX = rectB.left - containerRect.left + rectB.width / 2 + endXOffset
        const endY = rectB.top - containerRect.top + rectB.height / 2 + endYOffset

        const controlY = startY - curvature
        const d = `M ${startX},${startY} Q ${(startX + endX) / 2},${controlY} ${endX},${endY}`
        setPathD(d)
      }
    }

    // Initialize ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      updatePath()
    })

    // Observe the container element
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    // Call the updatePath initially to set the initial path
    updatePath()

    // Clean up the observer on component unmount
    return () => {
      resizeObserver.disconnect()
    }
  }, [containerRef, fromRef, toRef, curvature, startXOffset, startYOffset, endXOffset, endYOffset])

  return (
    <svg
      fill="none"
      width={svgDimensions.width}
      height={svgDimensions.height}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none absolute top-0 left-0 transform-gpu stroke-2", className)}
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
    >
      <path
        d={pathD}
        stroke={reduced ? gradientStopColor : pathColor}
        strokeWidth={pathWidth}
        strokeOpacity={reduced ? 0.45 : pathOpacity}
        strokeLinecap="round"
      />
      {reduced ? null : (
        <>
          <path d={pathD} strokeWidth={pathWidth} stroke={`url(#${id})`} strokeOpacity="1" strokeLinecap="round" />
          <defs>
            <motion.linearGradient
              className="transform-gpu"
              id={id}
              gradientUnits={"userSpaceOnUse"}
              initial={{
                x1: "0%",
                x2: "0%",
                y1: "0%",
                y2: "0%",
              }}
              animate={{
                x1: gradientCoordinates.x1,
                x2: gradientCoordinates.x2,
                y1: gradientCoordinates.y1,
                y2: gradientCoordinates.y2,
              }}
              transition={{
                delay,
                duration,
                ease: [0.16, 1, 0.3, 1], // https://easings.net/#easeOutExpo
                repeat,
                repeatDelay,
              }}
            >
              <stop stopColor={gradientStartColor} stopOpacity="0"></stop>
              <stop stopColor={gradientStartColor}></stop>
              <stop offset="32.5%" stopColor={gradientStopColor}></stop>
              <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0"></stop>
            </motion.linearGradient>
          </defs>
        </>
      )}
    </svg>
  )
}
