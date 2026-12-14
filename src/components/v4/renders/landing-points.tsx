/**
 * /ai-renders/[slug] — who the page is for: the section header beside a white card of checks.
 */
import type { RenderLanding } from "@/content/v4/render-landings"

import { CheckCircle } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function RendersLandingPoints({ points }: { points: RenderLanding["points"] }) {
  return (
    <section aria-labelledby="points-title" className="sk-container sk-section">
      <SectionIntro label={points.label} title={points.title} titleId="points-title" />
      <Reveal className="mt-12 min-[1200px]:mt-16">
        <ul className="grid gap-2 rounded-sk-hero bg-sk-surface p-2 min-[810px]:grid-cols-2">
          {points.items.map((item) => (
            <li key={item} className="sk-body-l flex items-start gap-3 rounded-sk-panel bg-sk-surface-2 p-6 min-[810px]:p-8">
              <CheckCircle className="mt-0.5 size-5 shrink-0 text-sk-accent" />
              {item}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
