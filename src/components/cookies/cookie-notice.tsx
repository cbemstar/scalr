"use client"

/**
 * Asks once about all tracking on the site, and stays until answered. Both answers look the same
 * and take one tap. The answer can be changed on /cookies.
 */
import Link from "next/link"

import { setCookieChoice, useCookieChoice } from "@/lib/cookie-choice"
import { isPrivatePath } from "@/lib/meta/shared"

import { useSitePath } from "../v4/use-site-path"
import { cookieButton } from "./cookie-button"

export function CookieNotice() {
  const choice = useCookieChoice()
  const path = useSitePath()
  // The cookie page has the same choice in it.
  if (choice !== null || isPrivatePath(path) || path === "/cookies") return null

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-2 bottom-20 z-[55] flex flex-col gap-3 rounded-sk-card border border-sk-line bg-sk-surface p-4 text-sk-ink shadow-lg min-[810px]:right-auto min-[810px]:bottom-6 min-[810px]:left-6 min-[810px]:max-w-[calc(100vw-260px)] min-[810px]:flex-row min-[810px]:items-center min-[810px]:gap-5 min-[810px]:py-3 min-[810px]:pr-3 min-[810px]:pl-5"
    >
      <p className="sk-small min-[810px]:max-w-[330px]">
        We use cookies to understand how our site is used and to measure our ads.{" "}
        <Link href="/cookies" className="whitespace-nowrap underline underline-offset-2">
          Cookie policy
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" className={cookieButton} onClick={() => setCookieChoice("denied")}>
          Reject all
        </button>
        <button type="button" className={cookieButton} onClick={() => setCookieChoice("granted")}>
          Accept all
        </button>
      </div>
    </section>
  )
}
