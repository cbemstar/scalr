"use client"

import { useEffect } from "react"

import { metaPurchase } from "@/lib/meta/pixel"

/** Tells Meta a render order was paid, once. Rendered only right after Stripe sends the client back. */
export function MetaPurchase({ eventId, value }: { eventId: string; value: number }) {
  useEffect(() => {
    metaPurchase({ eventId, value })
  }, [eventId, value])
  return null
}
