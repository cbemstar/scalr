"use client"

/** The current answer to the cookie notice, and a way to change it. On the cookie page. */
import { browserSaysNo, setCookieChoice, useCookieChoice } from "@/lib/cookie-choice"

import { cookieButton } from "./cookie-button"

export function CookieSettings() {
  const choice = useCookieChoice()
  const locked = choice === "denied" && browserSaysNo()
  const status =
    choice === "granted"
      ? "You accepted analytics and advertising cookies."
      : locked
        ? "Analytics and advertising cookies are off, because your browser asks sites not to share your data."
        : choice === "denied"
          ? "You rejected analytics and advertising cookies."
          : "Analytics and advertising cookies are off until you accept them."

  return (
    <div className="mb-4 flex flex-col gap-4 rounded-sk-card bg-sk-surface p-5 min-[810px]:p-6">
      <p role="status" className="!mb-0">
        {status}
      </p>
      {locked ? null : (
        <div className="flex gap-2 min-[810px]:max-w-[320px]">
          <button type="button" className={cookieButton} disabled={choice === "denied"} onClick={() => setCookieChoice("denied")}>
            Reject all
          </button>
          <button type="button" className={cookieButton} disabled={choice === "granted"} onClick={() => setCookieChoice("granted")}>
            Accept all
          </button>
        </div>
      )}
    </div>
  )
}
