/** “The problem”: centred heading + four sourced research stat cards (counters, phase-1 StatCard). */
import { aiProblem } from "@/content/v3/ai-consulting"

import { SectionHeading } from "../section-heading"
import { StatCard } from "../stat-card"

export function Problem() {
  return (
    <section aria-labelledby="lx-problem-title" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col items-center gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-problem-title" header={aiProblem.header} maxWidth={760} />
        <div className="flex w-full flex-col gap-4">
          <ul
            aria-label={aiProblem.statsLabel}
            className="grid w-full grid-cols-1 gap-3 min-[600px]:grid-cols-2 min-[1200px]:grid-cols-4"
          >
            {aiProblem.stats.map((stat) => (
              <li key={stat.label} className="flex">
                <StatCard stat={stat} className="w-full py-10" />
              </li>
            ))}
          </ul>
          <p className="lx-small text-center text-lx-muted">{aiProblem.note}</p>
        </div>
      </div>
    </section>
  )
}
