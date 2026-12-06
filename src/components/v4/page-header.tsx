/**
 * Inner-page header (STORCK Work / About / Blog / Contact): the standard 2-column grid — mono
 * `[ LABEL ]` and an aside (social proof, phone, email) in the 499px column; the h1 (first-line
 * indent) plus lead/filters in the 845px column. Top padding clears the absolute main nav
 * (content starts at y≈124 like the reference). Stacks below 1200px with the aside last.
 */
import { cn } from "@/lib/utils"

import { Reveal } from "./reveal"
import { BracketLabel } from "./section-intro"

type PageHeaderProps = {
  label: string
  /** Plain-string title (revealed as one block). Use `heading` for a custom h1. */
  title?: string
  /** Custom h1 element (e.g. word-by-word reveal). */
  heading?: React.ReactNode
  lead?: string
  /** Bottom of the label column on desktop; after the heading column below 1200px. */
  aside?: React.ReactNode
  /** Under the heading (filters, notes). */
  children?: React.ReactNode
  className?: string
}

export function PageHeader({ label, title, heading, lead, aside, children, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "sk-container pt-[116px] pb-12 min-[810px]:pt-[132px] min-[810px]:pb-16 min-[1200px]:pt-[124px] min-[1200px]:pb-[100px]",
        className
      )}
    >
      <div className="grid gap-6 min-[810px]:gap-8 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:grid-rows-[auto_1fr] min-[1200px]:gap-x-16 min-[1200px]:gap-y-10">
        <Reveal y={-40} delay={0}>
          <BracketLabel>{label}</BracketLabel>
        </Reveal>
        <div className="flex min-w-0 flex-col gap-6 min-[1200px]:col-start-2 min-[1200px]:row-span-2 min-[1200px]:row-start-1 min-[1200px]:gap-8">
          {heading ?? (
            <Reveal delay={0.1}>
              <h1 className="sk-h1 sk-indent">{title}</h1>
            </Reveal>
          )}
          {lead ? (
            <Reveal delay={0.3}>
              <p className="sk-lead max-w-[845px]">{lead}</p>
            </Reveal>
          ) : null}
          {children}
        </div>
        {aside ? (
          <div className="min-w-0 pt-2 min-[1200px]:col-start-1 min-[1200px]:row-start-2 min-[1200px]:self-end min-[1200px]:pt-0">
            {aside}
          </div>
        ) : null}
      </div>
    </header>
  )
}
