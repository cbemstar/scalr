/**
 * /v4/monthly-support — 8. Tiers: two cards in the home “ways to work together” style (p 8, r24, inner
 * panel r16). “Admin + marketing” is the featured ink card with a Magic UI Border Beam
 * (src/components/v4/craftwork/border-beam.tsx). A price only renders when the content sets
 * one. Under the cards: the AI time audit band (sticky-note yellow) and the terms note.
 */
import { engineTiers as t } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { BorderBeam } from "../craftwork/border-beam"
import { CheckCircle, Flag, Star } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function EngineTiers() {
  return (
    <section id="tiers" aria-labelledby="tiers-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={t.label} title={t.title} titleId="tiers-title" />

      <ul className="mt-12 grid gap-4 min-[1200px]:mt-16 min-[1200px]:grid-cols-2 min-[1200px]:gap-8">
        {t.tiers.map((tier, i) => {
          const dark = tier.featured
          const Icon = dark ? Star : Flag
          return (
            <Reveal as="li" key={tier.id} delay={0.1 + i * 0.15}>
              <article
                aria-labelledby={`tier-${tier.id}`}
                className={cn(
                  "relative flex h-full flex-col rounded-sk-large p-2",
                  dark ? "sk-on-dark bg-sk-ink text-sk-paper ring-1 ring-white/10 ring-inset" : "bg-sk-surface text-sk-ink"
                )}
              >
                {dark ? <BorderBeam size={140} duration={9} borderWidth={2} /> : null}
                <div className={cn("flex flex-col gap-8 rounded-sk-panel p-6 min-[810px]:p-8", dark ? "bg-sk-dark-2" : "bg-sk-surface-2")}>
                  <p className={cn("sk-label flex items-center gap-3 leading-[1.35]", dark && "text-sk-note")}>
                    <Icon className="h-6 w-5 shrink-0" />
                    {tier.for}
                  </p>
                  <h3 id={`tier-${tier.id}`} className="sk-h2">
                    {tier.name}
                  </h3>
                  {tier.price ? (
                    <p className="flex items-baseline gap-3">
                      <span className="sk-stat">{tier.price}</span>
                      <span className={cn("sk-body-l", dark ? "text-sk-muted-dark" : "text-sk-muted")}>/ month</span>
                    </p>
                  ) : null}
                  <Button href={tier.cta.href} label={tier.cta.label} variant={dark ? "light" : "dark"} block />
                </div>
                <ul aria-label={`${tier.name} includes`} className="flex flex-col gap-4 px-6 pt-8 pb-8 min-[810px]:px-8">
                  {tier.includes.map((f) => (
                    <li key={f} className="sk-body-l flex items-start gap-3">
                      <CheckCircle className={cn("mt-0.5 size-5 shrink-0", dark && "text-sk-note")} />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          )
        })}
      </ul>

      <Reveal delay={0.2}>
        <div className="mt-4 grid gap-6 rounded-sk-large bg-sk-note p-6 min-[810px]:grid-cols-[minmax(0,1fr)_auto] min-[810px]:items-center min-[810px]:p-8 min-[1200px]:mt-8 min-[1200px]:px-10">
          <div className="flex max-w-[760px] flex-col gap-2">
            <h3 className="sk-h4">{t.audit.name}</h3>
            <p className="sk-body-l">{t.audit.body}</p>
          </div>
          <Button href={t.audit.cta.href} label={t.audit.cta.label} className="min-[810px]:min-w-[240px]" />
        </div>
      </Reveal>
      <p className="sk-body mt-6 max-w-[820px] text-sk-muted">{t.note}</p>
    </section>
  )
}
