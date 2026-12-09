/**
 * About 5. Journey (STORCK `[ OUR JOURNEY ]`: a sticky three-line statement left, a 2-column grid
 * of tilted sticky-note year cards right, one highlighted). Scalr has fewer dated facts than the
 * template's 2008–2025 grid, so it shows four honest entries instead of six.
 */
import { journey } from "@/content/v4/about"
import { cn } from "@/lib/utils"

import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"
import { StickyNote } from "../sticky-note"

const tilts = ["min-[810px]:rotate-[1deg]", "min-[810px]:-rotate-[1.5deg]", "min-[810px]:-rotate-[1deg]", "min-[810px]:rotate-[1.5deg]"]

export function AboutJourney() {
  return (
    <section aria-labelledby="journey-title" className="sk-container sk-section">
      <div className="grid gap-10 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16">
        <div>
          <div className="flex flex-col gap-8 min-[1200px]:sticky min-[1200px]:top-[120px]">
            <Reveal y={-40} delay={0}>
              <BracketLabel>{journey.label}</BracketLabel>
            </Reveal>
            <Reveal>
              <h2 id="journey-title" className="sk-h2">
                {journey.statement.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h2>
            </Reveal>
          </div>
        </div>
        <ol className="grid gap-6 min-[810px]:grid-cols-2 min-[810px]:gap-x-6 min-[810px]:gap-y-8">
          {journey.notes.map((n, i) => (
            <Reveal as="li" key={n.year} delay={0.1 + (i % 2) * 0.15}>
              <StickyNote
                as="article"
                icon={n.icon}
                tone={n.tone}
                curl
                heading={<h3 className="sk-h4">{n.year}</h3>}
                className={cn("min-h-[260px]", tilts[i])}
              >
                <p className="sk-body-l px-6 pt-6 pb-10">{n.body}</p>
              </StickyNote>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
