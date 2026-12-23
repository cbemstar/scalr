"use client"

/** The current answer to the cookie notice, and a way to change it. On the cookie page. */
import { browserSaysNo, setCookieChoice, useCookieChoice } from "@/lib/cookie-choice"

const button =
  "min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted aria-pressed:border-foreground"

export function CookieSettings() {
  const choice = useCookieChoice()
  const locked = choice === "denied" && browserSaysNo()
  const status =
    choice === "granted"
      ? "You said yes, so statistics and ad cookies are on in this browser."
      : locked
        ? "Your browser asks sites not to share your data (Global Privacy Control), so statistics and ad cookies are off."
        : choice === "denied"
          ? "You said no, so statistics and ad cookies are off in this browser."
          : "You haven't answered yet, so statistics and ad cookies are off."

  return (
    <div className="mb-4 rounded-xl border border-border p-5">
      <p role="status" className="font-medium text-foreground">
        {status}
      </p>
      {locked ? null : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} aria-pressed={choice === "denied"} onClick={() => setCookieChoice("denied")}>
            Keep them off
          </button>
          <button type="button" className={button} aria-pressed={choice === "granted"} onClick={() => setCookieChoice("granted")}>
            Turn them on
          </button>
        </div>
      )}
    </div>
  )
}
