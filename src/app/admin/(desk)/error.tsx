"use client"

import { useRouter } from "next/navigation"
import { startTransition } from "react"

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter()
  return (
    <div className="ad-page">
      <section className="ad-panel ad-stack" role="alert">
        <h1 className="ad-h1">This page didn&apos;t load</h1>
        <p className="ad-muted max-w-[60ch]">
          Storage or the server didn&apos;t answer. Nothing was changed. Try again, and if it keeps happening check the logs in Vercel
          {error.digest ? ` for ${error.digest}` : ""}.
        </p>
        <button
          type="button"
          className="ad-btn ad-btn--ink w-fit"
          onClick={() =>
            startTransition(() => {
              router.refresh()
              reset()
            })
          }
        >
          Try again
        </button>
      </section>
    </div>
  )
}
