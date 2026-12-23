/**
 * A project's real figures: up to three numbers, then where they come from and the period.
 * Shared by the case study and the service page for that kind of work.
 */
import type { ProjectResults } from "@/content/v4/projects"

import { Reveal } from "../reveal"

export function ResultsFigures({ results }: { results: ProjectResults }) {
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-2.5 min-[810px]:grid-cols-3">
        {results.items.map((item) => (
          <Reveal key={item.label} className="flex flex-col-reverse justify-end gap-3 rounded-sk-card bg-sk-surface p-6">
            <dt className="sk-body text-sk-muted">{item.label}</dt>
            <dd className="sk-stat whitespace-nowrap">{item.value}</dd>
          </Reveal>
        ))}
      </dl>
      <p className="sk-small text-sk-muted">{results.source}</p>
    </div>
  )
}
