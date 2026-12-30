"use client"

/**
 * Counts presses on the booking link and on phone numbers, wherever they are on the site, so new
 * buttons are counted without extra code. `track` sends nothing until the visitor accepts cookies.
 * A press isn't a booking: Google's booking page doesn't tell this site whether a time was picked.
 */
import { useEffect } from "react"

import { v4Contact } from "@/content/v4/site"
import { isPrivatePath } from "@/lib/meta/shared"
import { track } from "@/lib/track"

/** Where on the page the link was: the header or footer, an open panel, or the section's id. */
function areaOf(link: Element) {
  if (link.closest("[role=dialog]")) return link.closest("#sk-menu") ? "menu" : "chat"
  if (link.closest("header")?.querySelector("[aria-haspopup=dialog]")) return "header"
  if (link.closest("footer")) return "footer"
  return link.closest("section[id]")?.id || "page"
}

export function ContactClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null
      const href = link?.getAttribute("href")
      if (!link || !href) return
      const page = window.location.pathname
      if (isPrivatePath(page)) return
      if (href === v4Contact.bookingLink) track("book_call_click", { page, area: areaOf(link) })
      else if (href.startsWith("tel:")) track("phone_click", { page, area: areaOf(link) })
    }
    // Capture, so a handler that stops the event doesn't hide the press.
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  return null
}
