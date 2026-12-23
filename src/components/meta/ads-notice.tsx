"use client"

/**
 * Asks before Meta's pixel loads, as one of the site's sticky notes. It stays until answered, and
 * both answers look the same and take one tap. The answer can be changed on /cookies.
 */
import Link from "next/link"

import { setAdsChoice, useAdsChoice } from "@/lib/meta/consent"
import { isPrivatePath } from "@/lib/meta/shared"

import { Paperclip } from "../v4/icons"
import { useSitePath } from "../v4/use-site-path"

const button =
  "min-h-11 flex-1 rounded-sk-button border border-sk-ink px-4 text-[15px] leading-[1.2] font-semibold transition-colors hover:bg-sk-ink hover:text-white"

export function AdsNotice() {
  const choice = useAdsChoice()
  const path = useSitePath()
  if (choice !== null || isPrivatePath(path)) return null

  return (
    <section
      aria-labelledby="ads-notice-title"
      className="fixed inset-x-2 bottom-20 z-[55] rounded-sk-card bg-sk-note p-5 text-sk-ink shadow-lg min-[810px]:right-6 min-[810px]:bottom-[92px] min-[810px]:left-auto min-[810px]:w-[360px]"
    >
      <Paperclip className="absolute -top-3 right-6 h-12 w-5" />
      <h2 id="ads-notice-title" className="pr-10 text-[18px] leading-[1.3] font-semibold tracking-[-0.01em]">
        Can I see if my ads work?
      </h2>
      <p className="sk-small mt-2">
        If you say yes, Meta&apos;s pixel sets cookies and tells me when an ad leads to an enquiry or an order. Meta can
        use your visit for its own ads too.{" "}
        <Link href="/privacy#meta-ads" className="underline underline-offset-2">
          What Meta gets
        </Link>
      </p>
      <div className="mt-4 flex gap-2">
        <button type="button" className={button} onClick={() => setAdsChoice("denied")}>
          No thanks
        </button>
        <button type="button" className={button} onClick={() => setAdsChoice("granted")}>
          Yes, that&apos;s fine
        </button>
      </div>
    </section>
  )
}
