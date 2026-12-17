"use client"

/**
 * /renders upload form — what the client sees after pressing "Send for previews".
 * Step 1 stays active while the order is really being sent; the rest tick through once it has
 * landed, then the form shows its thank-you panel. Steps and timing live in content.
 */
import { Check } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import AILoader from "@/components/ui/ai-loader"
import { cn } from "@/lib/utils"

export function SubmitProgress({ steps, active, title }: { steps: readonly string[]; active: number; title: string }) {
  const reduced = Boolean(useReducedMotion())
  const total = steps.length
  const pct = Math.min(active, total) / total
  return (
    <div className="flex flex-col gap-8 rounded-sk-panel bg-sk-surface-2 p-8 min-[810px]:p-12">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="sk-h4">{title}</h3>
          <AILoader variant="grid" className="text-sk-ink" label={`Step ${Math.min(active + 1, total)} of ${total}`} />
        </div>
        <div className="relative h-1 overflow-hidden rounded-full bg-sk-line" aria-hidden="true">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-sk-ink"
            initial={false}
            animate={{ width: `${Math.max(pct, 0.06) * 100}%` }}
            transition={{ duration: reduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
      <ol className="flex flex-col gap-2">
        {steps.map((label, i) => {
          const state = i < active ? "done" : i === active ? "active" : "waiting"
          return (
            <li
              key={label}
              aria-current={state === "active" ? "step" : undefined}
              className={cn(
                "flex min-h-14 items-center gap-4 rounded-sk-large px-4 py-3 transition-colors duration-300",
                state === "active" ? "bg-sk-surface" : "bg-transparent"
              )}
            >
              <span className="relative flex size-8 shrink-0 items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  {state === "done" ? (
                    <motion.span
                      key="done"
                      initial={reduced ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 22 }}
                      className="flex size-8 items-center justify-center rounded-full bg-sk-ink text-white"
                    >
                      <Check className="size-4" aria-hidden="true" />
                    </motion.span>
                  ) : state === "active" ? (
                    <motion.span key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sk-ink">
                      <AILoader variant="grid" className="text-sk-ink" />
                    </motion.span>
                  ) : (
                    <motion.span key="waiting" className="size-2 rounded-full bg-sk-line" />
                  )}
                </AnimatePresence>
              </span>
              <span className={cn("sk-body-l transition-colors duration-300", state === "waiting" ? "text-sk-muted" : "text-sk-ink")}>
                {label}
                {state === "active" ? <AILoader variant="dots" className="ml-1 align-middle text-sk-muted" /> : null}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
