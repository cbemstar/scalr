"use client"

/**
 * The client's review page: watermarked previews on the left, a comment panel on the right
 * (sticky on desktop), then approve → pay with Stripe → download the full-resolution files.
 * Comments and approval post to /api/renders/review; the job's key cookie is the only gate.
 */
import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { cn } from "@/lib/utils"

import { Button } from "../button"
import { CheckCircle } from "../icons"
import { StripeBadge } from "../stripe-badge"

export type ReviewImage = {
  key: string
  label: string
  src: string
  /** The 4K file (or the full-size original until the 4K one is made). */
  full: string
  fullLabel?: string
  /** Free smaller sizes, e.g. Full HD and Web. */
  smaller?: { label: string; href: string }[]
}
export type ReviewComment = { id: string; when: string; from: "client" | "scalr"; image: string; text: string }

type Props = {
  jobId: string
  images: ReviewImage[]
  comments: ReviewComment[]
  clientName: string
  approved: boolean
  paid: boolean
  priceLabel: string | null
  /** e.g. "NZ$1,245 deposit already paid" when the price shown is the balance. */
  depositNote?: string | null
  canCheckout: boolean
  fallbackPayUrl: string | null
  testMode: boolean
  /** Paid, and some 4K files are still being made. */
  fourKPending?: boolean
  /** The job's shared Google Drive folder, once every file is in it. */
  driveUrl?: string | null
}

const MAX = 2000

export function RendersReviewBoard(p: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [image, setImage] = useState("")
  const [text, setText] = useState("")
  const [error, setError] = useState("")
  const [local, setLocal] = useState<ReviewComment[]>([])
  const [confirming, setConfirming] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)

  const comments = [...p.comments, ...local.filter((l) => !p.comments.some((c) => c.text === l.text && c.image === l.image))]
  const indexOf = (key: string) => p.images.findIndex((i) => i.key === key)
  const tag = (key: string) => (indexOf(key) >= 0 ? `Image ${indexOf(key) + 1}` : "General")

  async function send(body: Record<string, string>) {
    const res = await fetch("/api/renders/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job: p.jobId, ...body }),
    })
    if (!res.ok) throw new Error(String(res.status))
  }

  async function onComment(e: React.FormEvent) {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setError("")
    try {
      await send({ action: "comment", text: t, image })
      setLocal((l) => [...l, { id: `local-${l.length}`, when: "Just now", from: "client", image, text: t }])
      setText("")
      startTransition(() => router.refresh())
    } catch {
      setError("That comment didn't send. Try again, or reply to Karan's email.")
    }
  }

  async function onApprove() {
    setError("")
    try {
      await send({ action: "approve" })
      startTransition(() => router.refresh())
    } catch {
      setError("That didn't go through. Try again, or reply to Karan's email.")
    }
  }

  function commentOn(key: string) {
    setImage(key)
    box.current?.focus()
  }

  return (
    <div className="mt-12 grid gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_420px] min-[1200px]:items-start">
      {/* Images */}
      <ul className="grid gap-4">
        {p.images.map((img, i) => {
          const count = comments.filter((c) => c.image === img.key).length
          return (
            <li
              key={img.key}
              className={cn(
                "rounded-sk-large bg-sk-surface p-2 transition-shadow",
                image === img.key && "shadow-[inset_0_0_0_2px_var(--sk-accent)]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={`Render ${i + 1}: ${img.label}`} className="w-full rounded-sk-panel" />
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3">
                <span className="sk-body min-w-0 wrap-anywhere">
                  <span className="font-semibold">Image {i + 1}</span> <span className="text-sk-muted">{img.label}</span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Comments stay open after payment, for any changes. */}
                  <button
                    type="button"
                    onClick={() => commentOn(img.key)}
                    className="sk-small rounded-sk-pill bg-sk-bg px-4 py-2.5 transition-colors hover:bg-sk-line focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
                  >
                    Comment{count ? ` (${count})` : ""}
                  </button>
                  {p.paid ? (
                    // Plain links, not next/link, so the full-size files aren't prefetched.
                    <>
                      {(img.smaller ?? []).map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          download
                          className="sk-small rounded-sk-pill bg-sk-bg px-4 py-2.5 transition-colors hover:bg-sk-line focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
                        >
                          {s.label}
                        </a>
                      ))}
                      <a
                        href={img.full}
                        download
                        className="sk-label inline-flex min-h-[50px] min-w-[160px] items-center justify-center rounded-sk-button bg-sk-ink px-4 text-sk-paper transition-opacity hover:opacity-90 focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
                      >
                        {img.fullLabel || "Download"}
                      </a>
                    </>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Panel */}
      <aside className="flex flex-col gap-2 rounded-sk-hero bg-sk-surface p-2 min-[1200px]:sticky min-[1200px]:top-[112px] min-[1200px]:max-h-[calc(100vh-130px)]">
        <div className="flex min-h-0 flex-1 flex-col gap-4 rounded-sk-panel bg-sk-surface-2 p-5">
          <h2 className="sk-h5">Comments</h2>
          <ul className="flex min-h-[80px] flex-col gap-2 overflow-y-auto min-[1200px]:max-h-[38vh]" aria-live="polite">
            {comments.length === 0 ? (
              <li className="sk-body text-sk-muted">
                No comments yet. Pick an image and tell Karan what you&apos;d like changed.
              </li>
            ) : (
              comments.map((c) => (
                <li key={c.id} className={cn("wrap-anywhere rounded-sk-panel px-4 py-3", c.from === "scalr" ? "bg-sk-bg" : "bg-white")}>
                  <p className="sk-small text-sk-muted">
                    {c.from === "scalr" ? "Karan, Scalr" : p.clientName} · {tag(c.image)} · {c.when}
                  </p>
                  <p className="sk-body mt-1 whitespace-pre-line">{c.text}</p>
                </li>
              ))
            )}
          </ul>
          {p.paid ? <p className="sk-small text-sk-muted">Need a change? Leave a comment and I&apos;ll get back to you.</p> : null}
          <form onSubmit={onComment} className="flex flex-col gap-3">
            <label htmlFor="rv-image" className="sr-only">
              Which image
            </label>
            <select
              id="rv-image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="sk-body w-full min-w-0 truncate rounded-sk-pill bg-sk-bg px-4 py-3 outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)]"
            >
              <option value="">General comment</option>
              {p.images.map((img, i) => (
                <option key={img.key} value={img.key}>
                  Image {i + 1}: {img.label}
                </option>
              ))}
            </select>
            <label htmlFor="rv-text" className="sr-only">
              Your comment
            </label>
            <textarea
              id="rv-text"
              ref={box}
              rows={3}
              maxLength={MAX}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. Darker cladding on the front, and more planting by the drive"
              className="sk-body min-h-[96px] resize-y rounded-sk-panel bg-sk-bg px-4 py-3 outline-none placeholder:text-sk-muted focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)]"
            />
            <Button type="submit" label={pending ? "Sending…" : "Send comment"} disabled={pending || !text.trim()} block className="justify-center disabled:opacity-60" />
          </form>
          {error ? (
            <p role="alert" className="sk-small text-sk-error">
              {error}
            </p>
          ) : null}
        </div>

        {/* Approve, pay, download */}
        <div className="flex flex-col gap-3 rounded-sk-panel bg-sk-ink p-5 text-sk-paper">
          {p.paid ? (
            <>
              <p className="sk-h5 flex items-center gap-2">
                <CheckCircle className="size-5 shrink-0" /> Paid, thank you
              </p>
              <p className="sk-body text-sk-muted-dark">
                {p.fourKPending
                  ? "Your 4K files are being made now and take a few minutes. Refresh this page to get them; Full HD and Web sizes are ready already."
                  : "Download each render in 4K from its card, or pick Full HD or Web for a smaller file."}
              </p>
              {p.driveUrl ? (
                <a href={p.driveUrl} target="_blank" rel="noopener noreferrer" className="sk-body underline underline-offset-4">
                  Open all files in Google Drive
                </a>
              ) : null}
            </>
          ) : !p.approved ? (
            <>
              <p className="sk-h5">Happy with these?</p>
              <p className="sk-body text-sk-muted-dark">
                Approve them and you can pay{p.priceLabel ? ` ${p.priceLabel}` : ""} to unlock the full-resolution files. Ask for
                changes first if anything&apos;s off.
              </p>
              {confirming ? (
                <div className="flex flex-col gap-2">
                  <Button type="button" variant="light" label="Yes, approve these" onClick={() => void onApprove()} disabled={pending} block className="justify-center" />
                  <button type="button" onClick={() => setConfirming(false)} className="sk-small min-h-11 text-sk-muted-dark underline">
                    Not yet
                  </button>
                </div>
              ) : (
                <Button type="button" variant="light" label="Approve renders" onClick={() => setConfirming(true)} block className="justify-center" />
              )}
            </>
          ) : p.canCheckout && p.priceLabel ? (
            <form method="post" action={`/api/renders/checkout?job=${p.jobId}`} className="flex flex-col gap-3">
              <p className="sk-h5">Approved. Pay {p.priceLabel} to download</p>
              <p className="sk-body text-sk-muted-dark">
                Secure card payment by Stripe. Your files unlock on this page straight after.{p.depositNote ? ` ${p.depositNote}.` : ""}
              </p>
              <Button type="submit" variant="light" label={`Pay ${p.priceLabel}`} block className="justify-center" />
              <StripeBadge tone="dark" />
              {p.testMode ? <p className="sk-small text-sk-muted-dark">Test mode: no real money is taken.</p> : null}
              <p className="sk-small text-sk-muted-dark">
                Paying accepts the <a href="/renders/terms" className="underline">render terms</a>, including how you can use the images.
              </p>
            </form>
          ) : p.fallbackPayUrl ? (
            <>
              <p className="sk-h5">Approved. Pay{p.priceLabel ? ` ${p.priceLabel}` : ""} to download</p>
              <Button href={p.fallbackPayUrl} variant="light" label="Pay securely" block className="justify-center" />
            </>
          ) : (
            <>
              <p className="sk-h5">Approved, thank you</p>
              <p className="sk-body text-sk-muted-dark">Karan will send you the payment details shortly.</p>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
