"use client"

import { useSitePath } from "@/components/v4/use-site-path"
import { useCookieChoice } from "@/lib/cookie-choice"
import { isPrivatePath } from "@/lib/meta/shared"

/**
 * Whether the cookie notice is on screen: "asking" while it waits for an answer, "none" when it
 * doesn't show, and "unknown" in the server's HTML, before the browser has looked for an answer.
 */
export function useCookieNotice(): "asking" | "none" | "unknown" {
  const choice = useCookieChoice()
  const path = useSitePath()
  // The cookie page has the same choice in it, and clients' private pages aren't tracked.
  if (isPrivatePath(path) || path === "/cookies") return "none"
  if (choice === "unknown") return "unknown"
  return choice === null ? "asking" : "none"
}
