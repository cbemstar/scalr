"use client"

/**
 * /renders upload form — the thank-you panel once an order has gone through. Built to leave no
 * doubt: a big tick that lands with a ring, a plain "it's in" headline, a recap of exactly what
 * was received (files, pack, email, reference) and what happens next.
 */
import { Check, Mail } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { forwardRef } from "react"

type Props = {
  title: string
  body: string
  email: string
  files: number
  pack: string
  reference?: string
  next: readonly { title: string; body: string }[]
}

export const OrderConfirmed = forwardRef<HTMLHeadingElement, Props>(function OrderConfirmed(
  { title, body, email, files, pack, reference, next },
  headingRef
) {
  const reduced = Boolean(useReducedMotion())
  const rise = (delay: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const } }
  const facts: [string, string][] = [
    ["Files received", `${files} file${files === 1 ? "" : "s"}`],
    ["Pack", pack],
    ["Confirmation sent to", email],
    ...(reference ? ([["Your reference", reference]] as [string, string][]) : []),
  ]

  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-2">
      <div className="relative overflow-hidden rounded-sk-panel bg-sk-ink p-8 text-white min-[810px]:p-12 min-[1200px]:p-16">
        <div className="flex flex-col items-start gap-8 min-[810px]:flex-row min-[810px]:items-center min-[810px]:gap-10">
          <span className="relative flex size-20 shrink-0 items-center justify-center min-[810px]:size-24">
            {!reduced ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-white/40"
                initial={{ scale: 0.6, opacity: 0.9 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 1.4, ease: "easeOut", delay: 0.25, repeat: 1, repeatDelay: 0.3 }}
              />
            ) : null}
            <motion.span
              className="flex size-full items-center justify-center rounded-full bg-white text-sk-ink"
              initial={reduced ? false : { scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 18 }}
            >
              <Check className="size-10 min-[810px]:size-12" strokeWidth={2.6} aria-hidden="true" />
            </motion.span>
          </span>
          <div className="flex flex-col gap-3">
            <motion.p {...rise(0.15)} className="sk-label text-white/60">
              Order received
            </motion.p>
            <motion.h3 {...rise(0.22)} ref={headingRef} tabIndex={-1} className="sk-h2 text-white outline-none">
              {title}
            </motion.h3>
            <motion.p {...rise(0.3)} className="sk-body-l max-w-[640px] text-white/75">
              {body}
            </motion.p>
          </div>
        </div>

        <motion.dl {...rise(0.4)} className="mt-10 grid gap-px overflow-hidden rounded-sk-large bg-white/10 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 bg-sk-ink/95 p-5">
              <dt className="sk-label text-white/50">{label}</dt>
              <dd className="sk-body-l break-words text-white">{value}</dd>
            </div>
          ))}
        </motion.dl>
      </div>

      <motion.div {...rise(0.55)} className="rounded-sk-panel bg-sk-surface-2 p-8 min-[810px]:p-12">
        <p className="sk-label text-sk-muted">What happens next</p>
        <ol className="mt-6 grid gap-6 min-[810px]:grid-cols-3">
          {next.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="sk-label flex size-8 shrink-0 items-center justify-center rounded-full bg-sk-ink text-white">{i + 1}</span>
              <span className="flex flex-col gap-1">
                <span className="sk-h6">{s.title}</span>
                <span className="sk-body text-sk-muted">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="sk-small mt-8 flex items-center gap-2 text-sk-muted">
          <Mail className="size-4 shrink-0" aria-hidden="true" />
          No email in a few minutes? Check spam, or write to karan@scalr.co.nz and quote your reference.
        </p>
      </motion.div>
    </div>
  )
})
