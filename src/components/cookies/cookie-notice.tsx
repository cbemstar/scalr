"use client"

/**
 * Asks once about all tracking on the site, and stays until answered. Both answers look the same
 * and take one tap. The answer can be changed on /cookies.
 *
 * On phones it's one slim bar along the bottom, so it doesn't sit on the page's own buttons, and the
 * chat button waits until it's answered (useCookieNotice).
 */
import Link from "next/link"

import { setCookieChoice } from "@/lib/cookie-choice"
import { cn } from "@/lib/utils"

import { useCookieNotice } from "./use-cookie-notice"
import { cookieButton } from "./cookie-button"

const button = cn(cookieButton, "max-[809px]:flex-none max-[809px]:px-3 max-[809px]:text-[13px] max-[359px]:px-2.5")

export function CookieNotice() {
  if (useCookieNotice() !== "asking") return null

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-2 bottom-2 z-[55] flex items-center gap-2 rounded-sk-panel border border-sk-line bg-sk-surface py-1.5 pr-1.5 pl-3.5 text-sk-ink shadow-lg min-[810px]:right-auto min-[810px]:bottom-6 min-[810px]:left-6 min-[810px]:max-w-[calc(100vw-260px)] min-[810px]:gap-5 min-[810px]:rounded-sk-card min-[810px]:py-3 min-[810px]:pr-3 min-[810px]:pl-5"
    >
      <p className="sk-small min-w-0 flex-1 max-[809px]:text-[13px] max-[809px]:leading-[1.3] min-[810px]:max-w-[330px]">
        <span className="min-[810px]:hidden">We use cookies to measure visits and ads. </span>
        <span className="max-[809px]:hidden">We use cookies to understand how our site is used and to measure our ads. </span>
        <Link href="/cookies" className="whitespace-nowrap underline underline-offset-2">
          <span className="max-[809px]:sr-only">Cookie </span>
          <span className="max-[809px]:capitalize">policy</span>
        </Link>
      </p>
      <div className="flex shrink-0 gap-1.5 min-[810px]:gap-2">
        <button type="button" className={button} onClick={() => setCookieChoice("denied")}>
          Reject<span className="max-[809px]:sr-only"> all</span>
        </button>
        <button type="button" className={button} onClick={() => setCookieChoice("granted")}>
          Accept<span className="max-[809px]:sr-only"> all</span>
        </button>
      </div>
    </section>
  )
}
