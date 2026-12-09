"use client"

/**
 * FAQ accordion (STORCK): white items, r18, padding 24; the panel opens with a ~400ms spring
 * and the plus-circle rotates into an ×. Single-open. Buttons carry aria-expanded/controls.
 * Without JS, the noscript style in the v4 layout shows every answer.
 */
import { useId, useState } from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

import { PlusCircle } from "./icons"
import { skSpring } from "./motion"

export type AccordionItem = { id: string; question: string; answer: string }

export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  const [open, setOpen] = useState<string | null>(null)
  const uid = useId()

  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {items.map((item) => {
        const isOpen = open === item.id
        const btnId = `${uid}-${item.id}-btn`
        const panelId = `${uid}-${item.id}-panel`
        return (
          <li key={item.id} className="rounded-sk-card bg-sk-surface">
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className="group flex w-full items-center justify-between gap-6 rounded-sk-card px-6 py-6 text-left min-[810px]:py-[22px]"
              >
                <span className="sk-h5 min-[1200px]:text-[28px] min-[1200px]:leading-[1.3]">{item.question}</span>
                <motion.span
                  className="shrink-0 text-sk-muted transition-colors group-hover:text-sk-ink"
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={skSpring.accordion}
                >
                  <PlusCircle className="size-6" strokeWidth={1.5} />
                </motion.span>
              </button>
            </h3>
            <motion.div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              data-sk-collapsible=""
              className="overflow-hidden"
              initial={false}
              animate={
                isOpen
                  ? { height: "auto", opacity: 1, visibility: "visible" }
                  : { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } }
              }
              transition={skSpring.accordion}
            >
              <p className="sk-body-l max-w-[680px] px-6 pb-6 text-sk-muted">{item.answer}</p>
            </motion.div>
          </li>
        )
      })}
    </ul>
  )
}
