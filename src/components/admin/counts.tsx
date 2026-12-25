"use client"

/**
 * The numbers beside Renders and Clients in the navigation. Pages that have already read the
 * records pass their count on, so showing it never costs another read from storage.
 */
import { useEffect, useSyncExternalStore } from "react"

type Counts = { renders: number; clients: number }
const NONE: Counts = { renders: 0, clients: 0 }
let counts = NONE
const listeners = new Set<() => void>()

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function update(next: Partial<Counts>) {
  counts = { renders: next.renders ?? counts.renders, clients: next.clients ?? counts.clients }
  listeners.forEach((fn) => fn())
}

export const useNavCounts = () =>
  useSyncExternalStore(
    subscribe,
    () => counts,
    () => NONE
  )

export function NavCounts({ renders, clients }: Partial<Counts>) {
  useEffect(() => update({ renders, clients }), [renders, clients])
  return null
}
