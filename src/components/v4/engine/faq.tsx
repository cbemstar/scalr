/**
 * /v4/monthly-support — 11. FAQ: the home FAQ layout — label + H2 on the left (sticky on desktop), the
 * shared single-open Accordion on the right.
 */
import { engineFaq } from "@/content/v4/engine"

import { Accordion } from "../accordion"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

const items = engineFaq.items.map((item, i) => ({ id: `engine-q${i + 1}`, question: item.q, answer: item.a }))

export function EngineFaq() {
  return (
    <section aria-labelledby="engine-faq-title" className="sk-container sk-section">
      <div className="grid gap-10 min-[1200px]:grid-cols-[minmax(0,560fr)_minmax(0,817fr)] min-[1200px]:gap-8">
        <div className="flex flex-col gap-6 min-[1200px]:sticky min-[1200px]:top-28 min-[1200px]:self-start">
          <Reveal y={-40} delay={0}>
            <BracketLabel>{engineFaq.label}</BracketLabel>
          </Reveal>
          <Reveal>
            <h2 id="engine-faq-title" className="sk-h2 max-w-[440px]">
              {engineFaq.title}
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <Accordion items={items} />
        </Reveal>
      </div>
    </section>
  )
}
