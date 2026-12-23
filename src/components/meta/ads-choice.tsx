"use client"

/** The current answer to the ads notice, and a way to change it. On the cookie page. */
import { browserSaysNo, setAdsChoice, useAdsChoice } from "@/lib/meta/consent"

const button =
  "min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted aria-pressed:border-foreground"

export function AdsChoice() {
  const choice = useAdsChoice()
  const locked = choice === "denied" && browserSaysNo()
  const status =
    choice === "granted"
      ? "You said yes. Meta's pixel is on in this browser."
      : locked
        ? "Your browser asks sites not to share your data (Global Privacy Control), so Meta's pixel is off."
        : choice === "denied"
          ? "You said no. Meta's pixel is off in this browser."
          : "You haven't answered yet, so Meta's pixel is off."

  return (
    <div className="mb-4 rounded-xl border border-border p-5">
      <p role="status" className="font-medium text-foreground">
        {status}
      </p>
      {locked ? null : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} aria-pressed={choice === "denied"} onClick={() => setAdsChoice("denied")}>
            Keep it off
          </button>
          <button type="button" className={button} aria-pressed={choice === "granted"} onClick={() => setAdsChoice("granted")}>
            Turn it on
          </button>
        </div>
      )}
    </div>
  )
}
