"use client"

import type { LenisOptions } from "lenis"
import { ReactLenis } from "lenis/react"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

function shouldPreventLenis(node: Node) {
  if (!(node instanceof HTMLElement)) return false

  const preventRoot = node.closest<HTMLElement>("[data-lenis-prevent]")
  if (!preventRoot) return false

  const styles = window.getComputedStyle(preventRoot)
  const allowsVerticalScroll = /auto|scroll|overlay/.test(styles.overflowY)
  const isActuallyScrollable = preventRoot.scrollHeight > preventRoot.clientHeight + 1

  return allowsVerticalScroll && isActuallyScrollable
}

/** Smooth scrolling for the public site. The admin scrolls natively, so it feels immediate. */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const isAdminPage = /^\/admin(\/|$)/.test(usePathname() ?? "")
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const options = useMemo<LenisOptions>(
    () => ({
      autoRaf: true,
      anchors: true,
      smoothWheel: !reduceMotion,
      lerp: reduceMotion ? 1 : 0.09,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      syncTouch: false,
      /*
       * Prevent Lenis only for containers that are currently scrollable.
       * This avoids wheel-traps when a "prevent" region has no overflow.
       */
      prevent: shouldPreventLenis,
    }),
    [reduceMotion]
  )

  if (isAdminPage) return children

  return (
    <ReactLenis root options={options}>
      {children}
    </ReactLenis>
  )
}
