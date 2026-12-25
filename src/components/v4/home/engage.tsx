/**
 * 8. Ways to work together (STORCK “Pricing”, without prices): giant title over two 688px cards
 * (padding 8, r24) — light “free intro call” and dark “Monthly support”. Each has an
 * inner panel (r16) with headline, a slot where the price was, a button and a short verbatim
 * quote, then a two-column checklist.
 */
import { recommendations } from "@/content/shared/testimonials"
import { engage } from "@/content/v4/home"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { GiantTitle } from "../giant-title"
import { CheckCircle, Flag, Star } from "../icons"
import { Reveal } from "../reveal"

const icons = { flag: Flag, star: Star } as const

export function Engage() {
  return (
    <section aria-labelledby="engage-title" className="sk-container sk-section">
      <h2 id="engage-title" className="sr-only">
        {engage.srTitle}
      </h2>
      <GiantTitle as="p" decorative estimate={4.9}>
        {engage.title}
      </GiantTitle>
      <ul className="relative grid gap-4 min-[1200px]:grid-cols-2 min-[1200px]:gap-8">
        {engage.cards.map((c, i) => {
          const dark = c.tone === "dark"
          const Icon = icons[c.icon as keyof typeof icons]
          const who = recommendations.find((r) => r.id === c.quoteId)
          return (
            <Reveal as="li" key={c.id} delay={0.1 + i * 0.15}>
              <article
                aria-labelledby={`engage-${c.id}`}
                className={cn(
                  "flex h-full flex-col rounded-sk-large p-2",
                  dark ? "sk-on-dark bg-sk-ink text-sk-paper" : "bg-sk-surface text-sk-ink"
                )}
              >
                <div className={cn("flex flex-col gap-10 rounded-sk-panel p-6 min-[810px]:p-8", dark ? "bg-sk-dark-2" : "bg-sk-surface-2")}>
                  <p className="sk-label flex items-center gap-4">
                    <Icon className="h-6 w-5" />
                    {c.eyebrow}
                  </p>
                  <h3 id={`engage-${c.id}`} className="sk-h3 max-w-[460px]">
                    <span className={dark ? "text-sk-muted-dark" : undefined}>{dark ? c.headlineMuted : c.headline}</span>{" "}
                    <span className={dark ? undefined : "text-sk-muted"}>{dark ? c.headline : c.headlineMuted}</span>
                  </h3>
                  <div className="grid gap-6 min-[810px]:items-end min-[810px]:gap-8 min-[810px]:max-[1199px]:grid-cols-2 min-[1440px]:grid-cols-2">
                    <div className="flex flex-col gap-4">
                      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="sk-stat">{c.slot}</span>
                        <span className={cn("sk-body-l whitespace-nowrap", dark ? "text-sk-muted-dark" : "text-sk-muted")}>/ {c.slotNote}</span>
                      </p>
                      <Button href={c.cta.href} label={c.cta.label} variant={dark ? "light" : "dark"} block />
                    </div>
                    {who ? (
                      <figure className={cn("flex flex-col gap-3 border-t pt-4", dark ? "border-sk-line-dark" : "border-sk-line")}>
                        <figcaption className="sk-body flex items-center justify-between gap-3">
                          <span>{who.name}</span>
                          <span className={cn("sk-label", dark ? "text-sk-muted-dark" : "text-sk-muted")}>{who.relationship}</span>
                        </figcaption>
                        <blockquote>
                          <p className="sk-hand text-[18px] leading-[1.4]">“{c.quote}”</p>
                        </blockquote>
                      </figure>
                    ) : null}
                  </div>
                </div>
                <ul className="grid gap-x-8 gap-y-4 px-6 pt-8 pb-8 min-[810px]:px-8 min-[810px]:max-[1199px]:grid-cols-2 min-[1440px]:grid-cols-2">
                  {c.features.map((f) => (
                    <li key={f} className="sk-body-l flex items-start gap-3">
                      <CheckCircle className="mt-0.5 size-5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
}
