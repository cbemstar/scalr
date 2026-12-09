"use client"

/**
 * STORCK filter pills (Work, Blog): DM Mono uppercase, white pills, the active one ink.
 * Real toggle buttons in a labelled group — `aria-pressed` marks the active filter; Tab moves
 * between pills and Enter/Space selects. Targets are 44px tall (the template's are 38).
 */
import { cn } from "@/lib/utils"

export type FilterOption = { value: string; label: string; count?: number }

export function FilterPills({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
  /** Accessible name of the group. */
  label: string
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2.5", className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "sk-label inline-flex min-h-11 items-center gap-2 rounded-sk-pill border px-4 transition-colors duration-[var(--sk-duration-fast)]",
              active
                ? "border-sk-ink bg-sk-ink text-white"
                : "border-sk-line bg-sk-surface text-sk-ink hover:border-sk-ink active:bg-sk-surface-2"
            )}
          >
            {o.label}
            {typeof o.count === "number" ? (
              <span className={cn("tabular-nums", active ? "text-sk-muted-dark" : "text-sk-muted")}>
                <span className="sr-only">, </span>
                {o.count}
                <span className="sr-only"> {o.count === 1 ? "item" : "items"}</span>
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
