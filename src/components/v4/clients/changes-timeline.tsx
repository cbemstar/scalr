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

export function ChangesTimeline({ items }: { items: TimelineItem[] }) {
  const [filter, setFilter] = useState("all")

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

  const shown = filter === "all" ? items : items.filter((i) => i.category === filter)
  const months: { label: string; items: TimelineItem[] }[] = []
  for (const i of shown) {
    const last = months.at(-1)
    if (last && last.label === i.monthLabel) last.items.push(i)
    else months.push({ label: i.monthLabel, items: [i] })
  }

  if (items.length === 0) {
    return (
      <p className="sk-body rounded-sk-panel bg-sk-surface px-5 py-4 text-sk-muted">
        Every change I make to your account will show here, with the date and why I made it.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {options.length > 2 ? <FilterPills label="Show changes by type" options={options} value={filter} onChange={setFilter} /> : null}
      {months.map((m) => (
        <div key={m.label} className="flex flex-col gap-3">
          <h3 className="sk-label text-sk-muted">{m.label}</h3>
          <ol className="flex flex-col gap-2">
            {m.items.map((i) => (
              <li
                key={i.id}
                className="grid gap-2 rounded-sk-panel bg-sk-surface p-5 min-[810px]:grid-cols-[150px_1fr] min-[810px]:gap-6"
              >
                <div className="flex flex-wrap items-center gap-2 min-[810px]:flex-col min-[810px]:items-start">
                  <time dateTime={i.date} className="sk-small text-sk-muted">
                    {i.dateLabel}
                  </time>
                  <span className="sk-label rounded-sk-pill bg-sk-bg px-2.5 py-1.5 text-[11px]">{i.categoryLabel}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="sk-h6">{i.title}</p>
                  {i.detail ? <p className="sk-body text-sk-muted">{i.detail}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}
