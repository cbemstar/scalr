/**
 * /v4/monthly-support — 5. Timeline: four steps on a track. Desktop: four columns under a horizontal
 * rule with a numbered stop per step; phone/tablet: a vertical rule with the stops on the left.
 * The last step (“Every month”) is the ink card — the part that keeps running.
 */
import { engineTimeline as t } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function EngineTimeline() {
  const last = t.steps.length - 1
  return (
    <section aria-labelledby="timeline-title" className="sk-container sk-section">
      <SectionIntro label={t.label} title={t.title} titleId="timeline-title" />

      <ol className="relative mt-12 grid gap-4 min-[1200px]:mt-16 min-[1200px]:grid-cols-4 min-[1200px]:gap-6">
        {/* Track */}
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-[23px] w-px bg-sk-line min-[1200px]:top-[23px] min-[1200px]:right-0 min-[1200px]:bottom-auto min-[1200px]:left-0 min-[1200px]:h-px min-[1200px]:w-auto"
        />
        {t.steps.map((s, i) => {
          const dark = i === last
          return (
            <Reveal as="li" key={s.title} delay={0.1 + i * 0.12} className="relative grid grid-cols-[48px_minmax(0,1fr)] gap-4 min-[1200px]:grid-cols-1 min-[1200px]:gap-6">
              <span
                aria-hidden="true"
                className={cn(
                  "sk-label relative z-10 flex size-12 items-center justify-center rounded-full ring-8 ring-sk-bg",
                  dark ? "bg-sk-note text-sk-ink" : "bg-sk-ink text-white"
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <article
                className={cn(
                  "flex h-full flex-col gap-3 rounded-sk-large p-6 min-[810px]:p-8",
                  dark ? "sk-on-dark bg-sk-ink text-sk-paper" : "bg-sk-surface"
                )}
              >
                <p className={cn("sk-label", dark ? "text-sk-note" : "text-sk-muted")}>{s.when}</p>
                <h3 className="sk-h4">{s.title}</h3>
                <p className={cn("sk-body-l", dark ? "text-sk-paper/85" : "text-sk-muted")}>{s.body}</p>
              </article>
            </Reveal>
          )
        })}
      </ol>
    </section>
  )
}
