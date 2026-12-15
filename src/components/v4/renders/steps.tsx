/**
 * /ai-renders — 3. How it works: four numbered cards, the first (the client's only step) in ink.
 * Titles and text start at the same height on every card; titles keep two lines of room on wide
 * screens so the text under them lines up too.
 */
import { rendersSteps as s } from "@/content/v4/renders"
import { cn } from "@/lib/utils"

import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function RendersSteps() {
  return (
    <section aria-labelledby="steps-title" className="sk-container sk-section">
      <SectionIntro label={s.label} title={s.title} titleId="steps-title" />
      <ol className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-4">
        {s.steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={0.1 + i * 0.1}>
            <article
              className={cn(
                "flex h-full flex-col gap-10 rounded-sk-large p-6 min-[810px]:p-8",
                i === 0 ? "sk-on-dark bg-sk-ink text-sk-paper" : "bg-sk-surface"
              )}
            >
              <span className={cn("sk-label", i === 0 ? "text-sk-note" : "text-sk-muted")}>
                {String(i + 1).padStart(2, "0")} {i === 0 ? "· You" : "· Scalr"}
              </span>
              <div className="flex flex-col gap-3">
                <h3 className="sk-h4 min-[1200px]:min-h-[2lh]">{step.title}</h3>
                <p className={cn("sk-body-l", i === 0 ? "text-sk-paper/80" : "text-sk-muted")}>{step.body}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
