/**
 * /v4/monthly-support — 9. What you can count on: an ink panel with five calm icon cards (no
 * numbers, no seals, nothing that reads as a guarantee). 1 column on phones, 2 on tablet, and
 * on desktop a 6-column grid: three cards on the first row, two wider ones on the second.
 */
import { engineGuarantees as g } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { CheckCircle, Flag, Hash, Heart, Key } from "../icons"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

const icons = [Key, Hash, Flag, Heart, CheckCircle]

export function EngineGuarantees() {
  return (
    <section aria-labelledby="count-on-title" className="sk-container sk-section">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-hero bg-sk-ink px-4 py-14 text-sk-paper min-[810px]:px-10 min-[810px]:py-20 min-[1200px]:px-16 min-[1200px]:py-[100px]">
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-25" />
        <div className="grid gap-8 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16">
          <Reveal y={-40} delay={0}>
            <BracketLabel className="text-sk-note">{g.label}</BracketLabel>
          </Reveal>
          <div className="flex flex-col gap-6">
            <Reveal>
              <h2 id="count-on-title" className="sk-h2 sk-indent text-white">
                {g.title}
              </h2>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="sk-lead max-w-[720px] text-sk-paper/85">{g.lead}</p>
            </Reveal>
          </div>
        </div>

        <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-6 min-[1200px]:gap-6">
          {g.items.map((item, i) => {
            const Icon = icons[i % icons.length]
            const lastOdd = i === g.items.length - 1 && g.items.length % 2 === 1
            return (
              <Reveal
                as="li"
                key={item.title}
                delay={0.1 + i * 0.08}
                className={cn(i < 3 ? "min-[1200px]:col-span-2" : "min-[1200px]:col-span-3", lastOdd && "min-[810px]:max-[1199px]:col-span-2")}
              >
                <article className="flex h-full flex-col gap-5 rounded-sk-large bg-sk-dark-2 p-6 ring-1 ring-white/10 ring-inset min-[810px]:p-8">
                  <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-sk-note text-sk-ink">
                    <Icon className="size-6" />
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="sk-h4 text-white">{item.title}</h3>
                    <p className="sk-body-l text-sk-paper/85">{item.body}</p>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
