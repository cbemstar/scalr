"use client"

/**
 * Footer newsletter card. No backend yet: submitting shows an inline confirmation.
 * TODO: wire to the real list (e.g. Klaviyo/Mailchimp via a server action) before launch.
 */
import { useId, useState } from "react"

import { footer } from "@/content/v3/site"

import { Button } from "./button"

export function NewsletterForm() {
  const id = useId()
  const [done, setDone] = useState(false)
  const copy = footer.newsletter

  return (
    <div className="flex flex-col gap-4 rounded-lx-panel bg-lx-surface p-5">
      <div className="flex flex-col gap-1.5">
        <h3 id={`${id}-title`} className="lx-title-m text-lx-text">
          {copy.title}
        </h3>
        <p className="lx-small text-lx-muted">{copy.body}</p>
      </div>
      <form
        aria-labelledby={`${id}-title`}
        className="flex flex-col gap-3 min-[1200px]:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          // TODO: send to the mailing list provider; for now confirm inline only.
          setDone(true)
        }}
      >
        <label htmlFor={`${id}-email`} className="sr-only">
          {copy.inputLabel}
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={copy.placeholder}
          disabled={done}
          className="h-[52px] w-full min-w-0 rounded-lx-pill min-[1200px]:w-auto min-[1200px]:flex-1 bg-lx-bg px-4 text-[16px] leading-none text-lx-text shadow-[inset_0_0_0_0_var(--lx-line)] transition-shadow duration-200 outline-none placeholder:text-lx-muted focus-visible:shadow-[inset_0_0_0_2px_var(--lx-accent)] disabled:opacity-60"
        />
        <Button label={copy.submit} type="submit" variant="subscribe" disabled={done} />
      </form>
      <p role="status" aria-live="polite" className="lx-small font-medium text-lx-accent empty:hidden">
        {done ? copy.success : ""}
      </p>
    </div>
  )
}
