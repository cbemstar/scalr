/**
 * Home entry point to /v4/monthly-support: a slim ink band after the services panel — eyebrow,
 * the offer headline and a link through to the offer page. Copy comes from engine.ts.
 */
import { engineHero } from "@/content/v4/engine"
import { v4Routes } from "@/content/v4/site"

import { Button } from "../button"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

export function EnginePromo() {
  return (
    <section aria-labelledby="engine-promo-title" className="sk-container">
      <Reveal>
        <div className="sk-on-dark relative isolate grid gap-6 overflow-hidden rounded-sk-large bg-sk-ink p-6 text-sk-paper min-[810px]:grid-cols-[minmax(0,1fr)_auto] min-[810px]:items-end min-[810px]:p-10 min-[1200px]:px-12">
          <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-25" />
          <div className="flex max-w-[760px] flex-col gap-4">
            <BracketLabel className="text-sk-note">{engineHero.eyebrow}</BracketLabel>
            <h2 id="engine-promo-title" className="sk-h3 text-white">
              {engineHero.title}
            </h2>
          </div>
          <Button href={v4Routes.monthlySupport} label="See monthly support" variant="light" className="min-w-[240px]" />
        </div>
      </Reveal>
    </section>
  )
}
