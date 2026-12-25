"use client"

/** Dialogs open inside the admin's own wrapper, where the brand's colours and fonts are defined. */
import { useSyncExternalStore } from "react"

export const ADMIN_ROOT_ID = "admin-root"

export const adminRoot = {
  get current() {
    return typeof document === "undefined" ? null : document.getElementById(ADMIN_ROOT_ID)
  },
} as React.RefObject<HTMLElement | null>

const never = () => () => {}
/** False on the server and until the page's script runs, so nothing risky can be pressed too early. */
export const useReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false
  )
