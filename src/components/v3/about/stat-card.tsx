/**
 * About stat card — same look as the shared StatCard (80px counter + label) but the source line
 * is optional, because most About figures are plain Scalr facts. Phone: 186px tall (40/24 padding).
 */
import type { AboutStat } from "@/content/v3/about"
import { cn } from "@/lib/utils"

import { Counter } from "../counter"

export function AboutStatCard({ stat, className }: { stat: AboutStat; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-lx-card bg-lx-surface px-6 py-10 text-center min-[1200px]:py-6",
        className
      )}
    >
      <p className="lx-stat text-lx-text">
        <Counter value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
      </p>
      <p className="lx-body text-lx-secondary">{stat.label}</p>
      {stat.source ? (
        <p className="lx-small text-lx-muted">
          <a
            href={stat.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-lx-line underline-offset-[3px] transition-colors hover:text-lx-text hover:decoration-current"
          >
            {stat.source.name}, {stat.source.year}
            <span className="sr-only"> (source, opens in a new tab)</span>
          </a>
        </p>
      ) : null}
    </div>
  )
}
