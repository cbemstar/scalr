/**
 * /ai-renders — 7. FAQ: the shared FAQ layout (sticky label + H2, single-open accordion).
 */
import { rendersFaq } from "@/content/v4/renders"

import { Accordion } from "../accordion"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

/** `extra` questions (from a landing page) are shown before the general ones. */
export function RendersFaq({ extra = [] }: { extra?: { q: string; a: string }[] } = {}) {
  const items = [...extra, ...rendersFaq.items].map((item, i) => ({ id: `renders-q${i + 1}`, question: item.q, answer: item.a }))
  return (
    <section aria-labelledby="renders-faq-title" className="sk-container sk-section">
      <div className="grid gap-10 min-[1200px]:grid-cols-[minmax(0,560fr)_minmax(0,817fr)] min-[1200px]:gap-8">
        <div className="flex flex-col gap-6 min-[1200px]:sticky min-[1200px]:top-28 min-[1200px]:self-start">
          <Reveal y={-40} delay={0}>
            <BracketLabel>{rendersFaq.label}</BracketLabel>
          </Reveal>
          <Reveal>
            <h2 id="renders-faq-title" className="sk-h2 max-w-[440px]">
              {rendersFaq.title}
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
