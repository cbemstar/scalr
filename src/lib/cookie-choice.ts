"use client"

/**
 * The visitor's answer to the cookie notice. One answer covers everything on the site that tracks:
 * Google Analytics, Google Tag Manager, PostHog and Meta's pixel. None of them loads until it's yes.
 * Kept in localStorage for a year, then asked again. A browser that sends Global Privacy Control
 * has already said no, so it isn't asked.
 */
import { useSyncExternalStore } from "react"

export type CookieChoice = "granted" | "denied"

const KEY = "scalr_cookie_choice"
const YEAR = 365 * 24 * 60 * 60 * 1000

const listeners = new Set<() => void>()
/** Used when storage is blocked: the answer then lasts for this page load. */
let memory: CookieChoice | null = null

export const browserSaysNo = () =>
  typeof navigator !== "undefined" && (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true

export function cookieChoice(): CookieChoice | null {
  if (typeof window === "undefined") return null
  if (browserSaysNo()) return "denied"
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null") as { choice?: unknown; at?: unknown } | null
    if (saved && (saved.choice === "granted" || saved.choice === "denied") && Date.now() - Number(saved.at) < YEAR) return saved.choice
  } catch {
    // Storage blocked or unreadable: fall through to this page load's answer.
  }
  return memory
}

export function setCookieChoice(choice: CookieChoice) {
  memory = choice
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }))
  } catch {
    // Storage blocked: `memory` holds it.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // An answer given in another tab.
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

/** "unknown" while the page is still server HTML, so the notice never flashes for someone who has answered. */
export const useCookieChoice = () => useSyncExternalStore<CookieChoice | null | "unknown">(subscribe, cookieChoice, () => "unknown")
