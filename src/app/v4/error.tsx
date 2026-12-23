"use client"

/** Shown inside the normal site layout when a page fails to load. */
import { Button } from "@/components/v4/button"
import { v4Contact, v4Routes } from "@/content/v4/site"

export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="sk-container pt-[124px] pb-24 min-[810px]:pt-[150px]">
      <h1 className="sk-h1 max-w-[845px]">This page didn’t load</h1>
      <p className="sk-lead mt-6 max-w-[620px] text-sk-muted">
        Something went wrong on my side. Try again, or email{" "}
        <a href={v4Contact.mailto} className="text-sk-ink underline underline-offset-4">
          {v4Contact.email}
        </a>{" "}
        if it keeps happening.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button label="Try again" onClick={() => reset()} />
        <Button href={v4Routes.home} label="Go to the home page" variant="light" />
      </div>
    </div>
  )
}
