/**
 * /ai-renders — 5. Packs: three cards in the monthly-support tier style; the builder pack is the
 * featured ink card with the Craftwork/Magic UI Border Beam. Each card's button jumps to the
 * upload form with that pack picked (?pack= is read by the form).
 */
import { rendersPacks as p, rendersRoute } from "@/content/v4/renders"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { BorderBeam } from "../craftwork/border-beam"
import { CheckCircle, Flag, Star } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

/** `basePath` keeps the pack buttons on the page they're on; `featured` picks the highlighted pack. */
export function RendersPacks({ basePath = rendersRoute, featured }: { basePath?: string; featured?: string } = {}) {
  return (
    <section id="packs" aria-labelledby="packs-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={p.label} title={p.title} lead={p.lead} titleId="packs-title" />
      <ul className="mt-12 grid gap-4 min-[1200px]:mt-16 min-[1200px]:grid-cols-3 min-[1200px]:gap-6">
        {p.packs.map((pack, i) => {
          const dark = featured ? pack.id === featured : pack.featured
          const Icon = dark ? Star : Flag
          return (
            <Reveal as="li" key={pack.id} delay={0.1 + i * 0.12}>
              <article
                aria-labelledby={`pack-${pack.id}`}
                className={cn(
                  "relative flex h-full flex-col rounded-sk-large p-2",
                  dark ? "sk-on-dark bg-sk-ink text-sk-paper ring-1 ring-white/10 ring-inset" : "bg-sk-surface text-sk-ink"
                )}
              >
                {dark ? <BorderBeam size={140} duration={9} borderWidth={2} /> : null}
                <div className={cn("flex flex-col gap-6 rounded-sk-panel p-6 min-[810px]:p-8", dark ? "bg-sk-dark-2" : "bg-sk-surface-2")}>
                  <p className={cn("sk-label flex items-center gap-3 leading-[1.35]", dark && "text-sk-note")}>
                    <Icon className="h-6 w-5 shrink-0" />
                    {pack.for}
                  </p>
                  <h3 id={`pack-${pack.id}`} className="sk-h3">
                    {pack.name}
                  </h3>
                  <p className="flex items-baseline gap-3">
                    <span className="sk-stat">{pack.price}</span>
                    {pack.priceNote ? (
                      <span className={cn("sk-body-l", dark ? "text-sk-muted-dark" : "text-sk-muted")}>{pack.priceNote}</span>
                    ) : null}
                  </p>
                  <Button
                    href={`${basePath}?pack=${pack.id}#upload`}
                    label="Start with this pack"
                    variant={dark ? "light" : "dark"}
                    block
                  />
                </div>
                <ul aria-label={`${pack.name} includes`} className="flex flex-col gap-4 px-6 pt-8 pb-8 min-[810px]:px-8">
                  {pack.includes.map((f) => (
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
      <p className="sk-body mt-6 max-w-[820px] text-sk-muted">{p.footnote}</p>
    </section>
  )
}
