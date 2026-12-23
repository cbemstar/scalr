"use client"

/**
 * Asks once about all tracking on the site, and stays until answered. Both answers look the same
 * and take one tap. The answer can be changed on /cookies.
 */
import Link from "next/link"

import { setCookieChoice, useCookieChoice } from "@/lib/cookie-choice"
import { isPrivatePath } from "@/lib/meta/shared"

import { useSitePath } from "../v4/use-site-path"

const button =
  "min-h-11 rounded-sk-button border border-sk-line px-4 text-[14px] leading-[1.2] font-semibold whitespace-nowrap transition-colors hover:border-sk-ink hover:bg-sk-ink hover:text-white max-[809px]:flex-1"

export function CookieNotice() {
  const choice = useCookieChoice()
  const path = useSitePath()
  if (choice !== null || isPrivatePath(path)) return null

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-2 bottom-20 z-[55] flex flex-col gap-3 rounded-sk-card border border-sk-line bg-sk-surface p-4 text-sk-ink shadow-lg min-[810px]:right-auto min-[810px]:bottom-6 min-[810px]:left-6 min-[810px]:max-w-[calc(100vw-260px)] min-[810px]:flex-row min-[810px]:items-center min-[810px]:gap-5 min-[810px]:py-3 min-[810px]:pr-3 min-[810px]:pl-5"
    >
      <p className="sk-small min-[810px]:max-w-[400px]">
        Cookies from Google, PostHog and Meta show me how this site is used and which ads work.{" "}
        <Link href="/cookies" className="underline underline-offset-2">
          Details
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" className={button} onClick={() => setCookieChoice("denied")}>
          No thanks
        </button>
        <button type="button" className={button} onClick={() => setCookieChoice("granted")}>
          That&apos;s fine
        </button>
      </div>
    </section>
  )
}
