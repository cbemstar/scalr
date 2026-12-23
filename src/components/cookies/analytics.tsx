"use client"

import { useEffect } from "react"

import { useSitePath } from "@/components/v4/use-site-path"
import { useCookieChoice } from "@/lib/cookie-choice"
import { isPrivatePath } from "@/lib/meta/shared"
import { startAnalytics, stopAnalytics } from "@/lib/site-analytics"

/** Starts the visitor statistics after a yes, on public pages. Renders nothing. */
export function Analytics() {
  const choice = useCookieChoice()
  const isPrivate = isPrivatePath(useSitePath())

  useEffect(() => {
    if (choice === "granted" && !isPrivate) void startAnalytics()
    else if (choice === "denied") void stopAnalytics()
  }, [choice, isPrivate])

  return null
}
