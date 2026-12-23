"use client"

/**
 * Preloader (STORCK): full-screen ink panel; “Scalr” (in the logo face, `font-logo`) appears letter by letter (from x 50,
 * rotateX 90, rotateY 20, opacity 0 — spring bounce .25 / .45s, .1s stagger), holds ~1s, then the
 * panel collapses (.7s, cubic-bezier(.7,0,.3,1)) while the word fades out moving up.
 *
 * Shown once per browser session, on the home page only, and never under reduced motion. Visitors
 * who land on any other page (from search or an ad) get the content straight away. The decision is made by an
 * inline script in the v4 layout before first paint (adds `html.sk-preload`), so there is no
 * flash; without JS the panel never shows.
 */
import { useEffect, useState } from "react"
import { motion } from "motion/react"

import { PRELOADER_KEY, skEase, skSpring, skTiming } from "./motion"

const WORD = "Scalr"

/** Inline, pre-paint opt-in. Kept tiny; mirrors PRELOADER_KEY. */
export const PRELOADER_SCRIPT = `try{if(location.pathname!=="/"){sessionStorage.setItem("${PRELOADER_KEY}","1")}else if(!sessionStorage.getItem("${PRELOADER_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("sk-preload")}}catch(e){}`

export function isPreloading() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("sk-preload")
}

export function Preloader() {
  const [active] = useState(isPreloading)
  const [phase, setPhase] = useState<"in" | "out" | "done">("in")

  useEffect(() => {
    if (!active) {
      // Not this visit: drop the (hidden) markup.
      const t = window.setTimeout(() => setPhase("done"), 0)
      return () => window.clearTimeout(t)
    }
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = "hidden"
    const inMs = (skTiming.letterStagger * WORD.length + 0.45 + skTiming.preloaderHold) * 1000
    const t1 = window.setTimeout(() => setPhase("out"), inMs)
    const t2 = window.setTimeout(() => {
      setPhase("done")
      root.classList.remove("sk-preload")
      root.style.overflow = prev
      try {
        sessionStorage.setItem(PRELOADER_KEY, "1")
      } catch {}
    }, inMs + skTiming.preloaderExit * 1000)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      root.style.overflow = prev
    }
  }, [active])

  if (phase === "done") return null

  return (
    <div className="sk-preloader pointer-events-none fixed inset-0 z-[100] items-center justify-center" aria-hidden="true">
      <motion.div
        className="absolute inset-0 origin-bottom bg-sk-ink"
        initial={false}
        animate={phase === "out" ? { scaleY: 0 } : { scaleY: 1 }}
        transition={{ duration: skTiming.preloaderExit, ease: skEase.panel }}
      />
      <motion.p
        className="relative flex text-[clamp(56px,10vw,120px)] font-logo leading-none tracking-tight text-white [perspective:600px]"
        initial={false}
        animate={phase === "out" ? { opacity: 0, y: -300 } : { opacity: 1, y: 0 }}
        transition={{ duration: skTiming.preloaderExit, ease: skEase.panel }}
      >
        {WORD.split("").map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, x: 50, rotateX: 90, rotateY: 20 }}
            animate={{ opacity: 1, x: 0, rotateX: 0, rotateY: 0 }}
            transition={{ ...skSpring.letter, delay: 0.1 + i * skTiming.letterStagger }}
          >
            {ch}
          </motion.span>
        ))}
      </motion.p>
    </div>
  )
}
