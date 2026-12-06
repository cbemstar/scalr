"use client"

/**
 * Accordion item (APG pattern: heading > button[aria-expanded][aria-controls] + region).
 * Items toggle independently. Two looks:
 * - "services": dark panel, number + 40px title, 0.5s ease-in-out height tween.
 * - "faq": white card, 20px question, ~0.4s spring.
 * The X icon sits at −45° (a “+”) when closed and turns to 0° when open.
 * Closed panels are height 0 + `inert`; a <noscript> rule in the v3 layout opens them without JS.
 */
import { useId, useState } from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

import { XIcon } from "./icons"
import { lxTransition, useLxReducedMotion } from "./motion"

type Variant = "services" | "faq"

type AccordionItemProps = {
  title: string
  /** Leading number (“01”), services desktop only. */
  number?: string
  variant: Variant
  defaultOpen?: boolean
  headingLevel?: "h3" | "h4"
  children: React.ReactNode
  className?: string
}

export function AccordionItem({
  title,
  number,
  variant,
  defaultOpen = false,
  headingLevel = "h3",
  children,
  className,
}: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen)
  const reduced = useLxReducedMotion()
  const id = useId()
  const buttonId = `${id}-button`
  const panelId = `${id}-panel`
  const Heading = headingLevel
  const isServices = variant === "services"

  const transition = reduced
    ? { duration: 0, opacity: { duration: 0.2 } }
    : isServices
      ? lxTransition.services
      : lxTransition.faq

  return (
    <div
      className={cn(
        isServices ? "flex flex-col" : "rounded-lx-tile bg-lx-surface px-6",
        className
      )}
    >
      <Heading className={cn(isServices ? "lx-h3 text-white" : "lx-title-m text-lx-text")}>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "group flex w-full items-center text-left",
            isServices ? "min-h-11 gap-6" : "min-h-11 gap-3 py-6"
          )}
        >
          {isServices && number ? (
            <span
              aria-hidden="true"
              className="hidden w-[100px] shrink-0 text-lx-muted min-[1200px]:block"
            >
              {number}
            </span>
          ) : null}
          <span className={cn("flex-1", isServices && "min-[1200px]:pl-[36px]")}>{title}</span>
          <motion.span
            aria-hidden="true"
            className={cn(
              "flex shrink-0 items-center justify-center",
              isServices ? "size-6 text-lx-on-dark min-[1200px]:size-8" : "size-7 text-lx-muted"
            )}
            initial={false}
            animate={{ rotate: open ? 0 : -45 }}
            transition={transition}
          >
            <XIcon size={isServices ? 32 : 28} className="size-full" />
          </motion.span>
        </button>
      </Heading>
      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        data-lx-collapsible=""
        inert={!open}
        initial={false}
        animate={{
          height: open ? "auto" : 0,
          opacity: open ? 1 : 0,
          // FAQ: question → answer gap is 12px, but the closed card keeps 24px bottom padding.
          marginTop: !isServices && open ? -12 : 0,
        }}
        transition={transition}
        className="overflow-hidden"
      >
        {children}
      </motion.div>
    </div>
  )
}
