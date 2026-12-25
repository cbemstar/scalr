"use client"

/**
 * Open/close panel in the site's accordion style (white card, r18, plus-circle that turns into ×,
 * ~400ms spring). Unlike the FAQ accordion, each one opens on its own and can start open. The
 * closed header still shows a one-line summary, so a client can read the dashboard without
 * opening anything. Without JS, the v4 layout's noscript style shows every panel.
 */
import { useId, useState } from "react"
import { motion } from "motion/react"

import { PlusCircle } from "@/components/v4/icons"
import { skSpring } from "@/components/v4/motion"
import { cn } from "@/lib/utils"

export function Collapsible({
  title,
  summary,
  badge,
  defaultOpen = false,
  size = "section",
  className,
  children,
}: {
  title: string
  /** One line under the title, shown open or closed. */
  summary?: string
  /** Small tag to the right of the title, e.g. a status. */
  badge?: React.ReactNode
  defaultOpen?: boolean
  /** "section" for a dashboard section, "item" for a card inside one. */
  size?: "section" | "item"
  className?: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const uid = useId()
  const btnId = `${uid}-btn`
  const panelId = `${uid}-panel`
  const big = size === "section"
  const Heading = big ? "h2" : "h3"

  return (
    <div className={cn("rounded-sk-card bg-sk-surface", className)}>
      <Heading>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className={cn(
            "group flex w-full items-start justify-between gap-5 rounded-sk-card text-left",
            big ? "px-6 py-6 min-[810px]:px-8" : "px-5 py-5"
          )}
        >
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className={cn("min-w-0 wrap-anywhere", big ? "sk-h5" : "sk-h6")}>{title}</span>
              {badge}
            </span>
            {summary ? <span className="sk-body text-sk-muted">{summary}</span> : null}
          </span>
          <motion.span
            className="mt-1 shrink-0 text-sk-muted transition-colors group-hover:text-sk-ink"
            animate={{ rotate: open ? 45 : 0 }}
            transition={skSpring.accordion}
          >
            <PlusCircle className={big ? "size-7" : "size-6"} strokeWidth={1.5} />
            <span className="sr-only">{open ? "Hide" : "Show"}</span>
          </motion.span>
        </button>
      </Heading>
      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        data-sk-collapsible=""
        className="overflow-hidden"
        initial={false}
        animate={
          open
            ? { height: "auto", opacity: 1, visibility: "visible" }
            : { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } }
        }
        transition={skSpring.accordion}
      >
        <div className={big ? "px-6 pb-7 min-[810px]:px-8" : "px-5 pb-5"}>{children}</div>
      </motion.div>
    </div>
  )
}
