"use client"

/**
 * Shared motion tokens + hooks for v3 (Luxina). Values mirror the CSS variables in
 * src/app/v3/v3.css so CSS transitions (hovers, appear) and motion/react (scroll, menu,
 * accordions, counters, marquee) move the same way.
 */
import { useCallback, useSyncExternalStore } from "react"
import type { Transition } from "motion/react"

type Bezier = [number, number, number, number]

/** Framer's default tween — `--lx-ease`. */
export const lxEase: Bezier = [0.44, 0, 0.56, 1]
/** Image settle — `--lx-ease-out`. */
export const lxEaseOut: Bezier = [0.22, 1, 0.36, 1]
/** Counter ease, fitted to the reference's samples (16% at 0.1s, 62% at 0.3s, 89% at 0.5s). */
export const lxEaseCount: Bezier = [0.4, 0.5, 0.15, 1]

export const lxDuration = {
  appear: 0.6,
  menu: 0.4,
  backdrop: 0.6,
  services: 0.5,
  faq: 0.4,
  count: 1,
} as const

export const lxTransition = {
  menuPanel: { duration: lxDuration.menu, ease: lxEase } satisfies Transition,
  backdrop: { duration: lxDuration.backdrop, ease: lxEase } satisfies Transition,
  services: { duration: lxDuration.services, ease: lxEase } satisfies Transition,
  faq: { type: "spring", bounce: 0, duration: lxDuration.faq } satisfies Transition,
  /** Scroll-linked smoothing (jump 0→600px settles in ~0.45s). */
  scrollSpring: { stiffness: 300, damping: 40, restDelta: 0.001 },
} as const

/** Desktop breakpoint of the reference (Framer “Desktop” ≥1200px). */
export const LX_DESKTOP_QUERY = "(min-width: 1200px)"

/** Server-safe `matchMedia` subscription; returns `false` during SSR and hydration. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query)
      mql.addEventListener("change", onChange)
      return () => mql.removeEventListener("change", onChange)
    },
    [query]
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

export function useIsDesktop(): boolean {
  return useMediaQuery(LX_DESKTOP_QUERY)
}

/**
 * `prefers-reduced-motion`, hydration-safe: false on the server and during hydration, then the
 * real value (motion's own hook reads matchMedia on the first client render, which would
 * mismatch server markup that depends on it).
 */
export function useLxReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}
