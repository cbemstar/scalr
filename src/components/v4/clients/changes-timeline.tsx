"use client"

/**
 * The client's timeline of changes Karan made, newest first, grouped by month, with filter pills
 * by kind of change (conversion tracking, keywords, headlines …).
 */
import { useMemo, useState } from "react"

import { FilterPills } from "@/components/v4/filter-pills"

export type TimelineItem = {
  id: string
  /** YYYY-MM-DD */
  date: string
  dateLabel: string
  monthLabel: string
  category: string
  categoryLabel: string
  title: string
  detail: string
}

/** Latest few changes first; the rest (and the filter) appear on "See all changes". */
export function ChangesTimeline({ items, initial = 4 }: { items: TimelineItem[]; initial?: number }) {
  const [filter, setFilter] = useState("all")
  const [all, setAll] = useState(items.length <= initial)

  const options = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>()
    for (const i of items) {
      const c = counts.get(i.category) ?? { label: i.categoryLabel, count: 0 }
      c.count++
      counts.set(i.category, c)
    }
    return [
      { value: "all", label: "All", count: items.length },
      ...[...counts.entries()].map(([value, c]) => ({ value, label: c.label, count: c.count })),
    ]
  }, [items])

  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter)
  const shown = all ? filtered : filtered.slice(0, initial)
  const months: { label: string; items: TimelineItem[] }[] = []
  for (const i of shown) {
    const last = months.at(-1)
    if (last && last.label === i.monthLabel) last.items.push(i)
    else months.push({ label: i.monthLabel, items: [i] })
  }

  if (items.length === 0) {
    return (
      <p className="sk-body text-sk-muted">
        Every change I make to your account will show here, with the date and why I made it.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {all && options.length > 2 ? <FilterPills label="Show changes by type" options={options} value={filter} onChange={setFilter} /> : null}
      {months.map((m) => (
        <div key={m.label} className="flex flex-col gap-3">
          <h3 className="sk-label text-sk-muted">{m.label}</h3>
          <ol className="flex flex-col gap-2">
            {m.items.map((i) => (
              <li
                key={i.id}
                className="grid gap-2 rounded-sk-panel bg-sk-bg p-5 min-[810px]:grid-cols-[150px_minmax(0,1fr)] min-[810px]:gap-6"
              >
                <div className="flex flex-wrap items-center gap-2 min-[810px]:flex-col min-[810px]:items-start">
                  <time dateTime={i.date} className="sk-small text-sk-muted">
                    {i.dateLabel}
                  </time>
                  <span className="sk-label rounded-sk-pill bg-sk-surface px-2.5 py-1.5 text-[11px] whitespace-nowrap">{i.categoryLabel}</span>
                </div>
                <div className="flex min-w-0 flex-col gap-1.5 wrap-anywhere">
                  <p className="sk-h6">{i.title}</p>
                  {i.detail ? <p className="sk-body text-sk-muted">{i.detail}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
      {!all ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="sk-label inline-flex min-h-11 w-fit items-center rounded-sk-pill border border-sk-line bg-sk-surface px-4 transition-colors hover:border-sk-ink"
        >
          See all {items.length} changes
        </button>
      ) : null}
    </div>
  )
}
