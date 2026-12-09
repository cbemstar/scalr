/**
 * The ONE set of motion tokens for v4 (STORCK). Values come from the reference's motion
 * inventory (spec §d) and are mirrored by the CSS variables in src/app/v4/v4.css
 * (`--sk-ease`, `--sk-ease-spring`, …) for CSS-driven hovers.
 *
 * No "use client" here so server components can import the constants; the hooks are only
 * called from client components.
 */
import { useCallback, useSyncExternalStore } from "react"
import type { Transition } from "motion/react"

type Bezier = [number, number, number, number]

export const skEase = {
  /** Framer default tween. */
  standard: [0.44, 0, 0.56, 1] as Bezier,
  out: [0.22, 1, 0.36, 1] as Bezier,
  /** Preloader exit. */
  panel: [0.7, 0, 0.3, 1] as Bezier,
  /** Hero book card rise. */
  card: [0.68, 0, 0, 0.99] as Bezier,
}

export const skSpring = {
  /** Hero heading / categories / body. */
  hero: { type: "spring", stiffness: 121, damping: 27, mass: 0.3 } satisfies Transition,
  /** Standard in-view reveal. */
  reveal: { type: "spring", bounce: 0.1, duration: 1.2 } satisfies Transition,
  /** Buttons, card arrows, slide-in graphics. */
  ui: { type: "spring", bounce: 0.2, duration: 0.4 } satisfies Transition,
  /** Reveal header (≈250ms). */
  header: { type: "spring", stiffness: 400, damping: 30 } satisfies Transition,
  /** FAQ open/close (≈400ms). */
  accordion: { type: "spring", bounce: 0, duration: 0.4 } satisfies Transition,
  /** Preloader letters. */
  letter: { type: "spring", bounce: 0.25, duration: 0.45 } satisfies Transition,
}

export const skTiming = {
  /** Default delay of the in-view reveal. */
  revealDelay: 0.2,
  /** Fraction of an element that must be visible before it reveals (owner's brief: 0.15–0.2). */
  revealAmount: 0.15,
  revealDistance: 40,
  /** Preloader: stagger per letter, hold, exit. */
  letterStagger: 0.1,
  preloaderHold: 1.0,
  preloaderExit: 0.7,
  /** Logos/tools marquee speed. */
  marqueePxPerSecond: 50,
} as const

/** Hero entrance delays. With the preloader they wait for it; without, they start at once. */
export const heroDelays = {
  withPreloader: { heading: 1.33, categories: 1.35, body: 1.8, card: 0.9 },
  direct: { heading: 0.15, categories: 0.2, body: 0.45, card: 0.1 },
} as const

export const SK_DESKTOP_QUERY = "(min-width: 1200px)"
export const SK_TABLET_QUERY = "(min-width: 810px)"
export const SK_REDUCED_QUERY = "(prefers-reduced-motion: reduce)"

/** Server-safe `matchMedia` subscription; `false` during SSR and hydration. */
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

/** `prefers-reduced-motion`, hydration-safe. */
export function useSkReducedMotion(): boolean {
  return useMediaQuery(SK_REDUCED_QUERY)
}

/** Session flag set by the preloader; the hero reads it to time its entrance. */
export const PRELOADER_KEY = "sk-preloaded"
