/** White stat card: counter (80px) + label + small source line. */
import type { Stat } from "@/content/v3/home"
import { cn } from "@/lib/utils"

import { Counter } from "./counter"

export function StatCard({ stat, className }: { stat: Stat; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-lx-card bg-lx-surface p-6 text-center",
        className
      )}
    >
      <p className="lx-stat text-lx-text">
        <Counter value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
      </p>
      <p className="lx-body text-lx-secondary">{stat.label}</p>
      <p className="lx-small pt-1 text-lx-muted">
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
    </div>
  )
}
