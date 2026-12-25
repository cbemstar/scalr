/**
 * STORCK's standard 2-column section header: mono `[ LABEL ]` in a 499px column, heading (with
 * a first-line indent) and optional 22px lead in an 845px column, gap 64. Stacks below 1200px.
 */
import { cn } from "@/lib/utils"

import { keepWords } from "./keep-words"
import { Reveal } from "./reveal"

export function BracketLabel({
  children,
  className,
  as: Tag = "p",
}: {
  children: React.ReactNode
  className?: string
  as?: "p" | "span"
}) {
  return (
    // Plain inline text, so the closing bracket stays with the last word when a label wraps.
    <Tag className={cn("sk-label block leading-[1.35]", className)}>
      <span aria-hidden="true" className="mr-1.5">[</span>
      {children}
      <span aria-hidden="true" className="ml-1.5">]</span>
    </Tag>
  )
}

type SectionIntroProps = {
  label: string
  title: string
  lead?: string
  /** id for aria-labelledby on the section. */
  titleId?: string
  /** Extra content under the label (desktop left column). */
  aside?: React.ReactNode
  children?: React.ReactNode
  className?: string
  /** Heading level (h1 on inner pages). */
  as?: "h1" | "h2"
}

export function SectionIntro({ label, title, lead, titleId, aside, children, className, as = "h2" }: SectionIntroProps) {
  const Heading = as
  return (
    <div
      className={cn(
        "grid gap-8 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16",
        className
      )}
    >
      <div className="flex flex-col justify-between gap-10">
        <Reveal y={-40} delay={0}>
          <BracketLabel>{label}</BracketLabel>
        </Reveal>
        {aside}
      </div>
      <div className="flex flex-col gap-6">
        <Reveal>
          <Heading id={titleId} className={cn(as === "h1" ? "sk-h1" : "sk-h2", "sk-indent")}>
            {keepWords(title)}
          </Heading>
        </Reveal>
        {lead ? (
          <Reveal delay={0.3}>
            <p className="sk-lead max-w-[845px]">{lead}</p>
          </Reveal>
        ) : null}
        {children}
      </div>
    </div>
  )
}
