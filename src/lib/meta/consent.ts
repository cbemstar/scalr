"use client"

/**
 * The visitor's answer to "Can I see if my ads work?". Nothing from Meta loads until it's yes.
 * Kept in localStorage for a year, then asked again. A browser that sends Global Privacy Control
 * has already said no, so it isn't asked.
 */
import { useSyncExternalStore } from "react"

export type AdsChoice = "granted" | "denied"

const KEY = "scalr_ads_choice"
const YEAR = 365 * 24 * 60 * 60 * 1000

const listeners = new Set<() => void>()
/** Used when storage is blocked: the answer then lasts for this page load. */
let memory: AdsChoice | null = null

export const browserSaysNo = () =>
  typeof navigator !== "undefined" && (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true

export function adsChoice(): AdsChoice | null {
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

export function setAdsChoice(choice: AdsChoice) {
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
export const useAdsChoice = () => useSyncExternalStore<AdsChoice | null | "unknown">(subscribe, adsChoice, () => "unknown")
