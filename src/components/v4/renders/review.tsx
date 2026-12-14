/**
 * /ai-renders — 4. Human in the loop: a dark panel with the promise and three checks, and Karan's
 * handwritten note on the sticky-note card (same note style as the monthly-support CTA).
 */
import { rendersReview as r } from "@/content/v4/renders"

import { CheckCircle, Paperclip } from "../icons"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

export function RendersReview() {
  return (
    <section aria-labelledby="review-title" className="p-2">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-hero bg-sk-ink px-6 py-16 text-sk-paper min-[810px]:px-12 min-[1200px]:px-16 min-[1200px]:py-24">
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-[0.22]" />
        <div className="grid gap-12 min-[1200px]:grid-cols-[minmax(0,1fr)_380px] min-[1200px]:items-center min-[1200px]:gap-20">
          <div className="flex flex-col gap-8">
            <Reveal y={-40} delay={0}>
              <BracketLabel className="text-sk-note">{r.label}</BracketLabel>
            </Reveal>
            <Reveal>
              <h2 id="review-title" className="sk-h2 max-w-[820px] text-white">
                {r.title}
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="sk-lead max-w-[720px] text-sk-paper/85">{r.body}</p>
            </Reveal>
            <Reveal delay={0.3}>
              <ul className="flex flex-col gap-4">
                {r.points.map((p) => (
                  <li key={p} className="sk-body-l flex items-start gap-3">
                    <CheckCircle className="mt-0.5 size-5 shrink-0 text-sk-note" />
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.3}>
            <aside
              aria-label="A note from Karan"
              className="relative mx-auto max-w-[380px] rounded-sk-card bg-sk-note p-8 pt-10 text-sk-ink shadow-[0_14px_30px_-18px_rgb(0_0_0/0.6)] min-[1200px]:-rotate-2"
            >
              <Paperclip className="absolute -top-3 right-8 h-12 w-5 text-sk-ink" />
              <p className="sk-hand text-[24px] leading-[1.45]">{r.note}</p>
              <p className="sk-label mt-6">— Karan</p>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
