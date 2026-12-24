/**
 * About 2. People (STORCK team grid: a dark “Join our team” card + five 384px portrait cards in
 * a 3-column grid). Scalr is one person, so: the dark card explains that, ONE portrait card for
 * Karan, and four fact cards (same card shell, a drawing in place of a photo) — each fact from
 * the live site or LinkedIn — then the shared LinkedIn profile card.
 */
import Image from "next/image"

import { aboutPage, people, type FactCard } from "@/content/v4/about"
import { v4Contact } from "@/content/v4/site"

import { cn } from "@/lib/utils"

import { Button } from "../button"
import { ArrowRight } from "../icons"
import { NzbnTag, NzMap, QuoteStack, YearRings } from "../illustrations/facts"
import { LinkedInCard } from "../linkedin-card"
import { Wordmark } from "../logo"
import { Reveal } from "../reveal"

const card = "flex h-full min-h-[340px] min-[810px]:min-h-[420px] flex-col rounded-sk-large bg-sk-surface p-4 min-[1200px]:min-h-[520px]"

const tile =
  "relative flex-1 overflow-hidden rounded-sk-image max-[809px]:aspect-square max-[809px]:max-h-[440px] max-[809px]:w-full max-[809px]:flex-none"

function FactArt({ art }: { art: FactCard["art"] }) {
  const fill = "absolute inset-0 size-full overflow-visible"
  switch (art) {
    case "rings":
      return <YearRings className={fill} />
    case "map":
      return <NzMap className={fill} />
    case "tag":
      return <NzbnTag number={v4Contact.nzbn} className={fill} />
    case "quotes":
      return <QuoteStack className={fill} />
  }
}

export function AboutPeople() {
  const f = aboutPage.founder
  return (
    <section aria-labelledby="people-title" className="sk-container sk-section">
      <h2 id="people-title" className="sr-only">
        {people.srTitle}
      </h2>
      <ul className="grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-3 min-[1200px]:gap-8">
        <Reveal as="li">
          <div className="sk-on-dark relative flex h-full min-h-[420px] flex-col overflow-hidden rounded-sk-large bg-sk-ink p-6 text-sk-paper min-[1200px]:min-h-[520px] min-[1200px]:p-8">
            <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-30" />
            <Wordmark className="relative text-[28px]" />
            <div className="relative mt-auto flex flex-col gap-4">
              <h3 className="sk-h4">{people.join.title}</h3>
              <p className="sk-body text-sk-paper/90">{people.join.body}</p>
            </div>
            <Button href={people.join.cta.href} label={people.join.cta.label} variant="light" className="relative mt-10" />
          </div>
        </Reveal>

        <Reveal as="li" delay={0.3}>
          <figure className={card}>
            <div className={cn(tile, "bg-sk-surface-2")}>
              <Image
                src={f.image.src}
                alt={f.image.alt}
                fill
                sizes="(min-width: 1200px) 352px, (min-width: 810px) 45vw, 92vw"
                className="object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="flex flex-col items-center gap-1 pt-6 pb-3 text-center">
              <span className="sk-h4">{people.founder.name}</span>
              <span className="sk-small text-sk-muted">{people.founder.role}</span>
            </figcaption>
          </figure>
        </Reveal>

        {people.facts.map((fact, i) => (
          <Reveal as="li" key={fact.title} delay={0.2 + ((i + 2) % 3) * 0.1}>
            <article className={card}>
              <div className={cn(tile, fact.art === "rings" ? "bg-sk-ink" : "bg-[#ebebeb]")}>
                <FactArt art={fact.art} />
              </div>
              <div className="flex flex-col items-center gap-1 pt-6 pb-3 text-center">
                <h3 className="sk-h4">
                  <span className="sr-only">{fact.value}: </span>
                  {fact.title}
                </h3>
                <p className="sk-small text-sk-muted">{fact.body}</p>
                {fact.link ? (
                  <a
                    href={fact.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sk-small group mt-1 inline-flex min-h-11 items-center gap-1.5 underline decoration-sk-line decoration-1 underline-offset-4 hover:decoration-sk-ink"
                  >
                    {fact.link.label}
                    <ArrowRight className="size-3.5 -rotate-45 transition-transform group-hover:translate-x-0.5" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
      <Reveal delay={0.1} className="mt-4 min-[1200px]:mt-8">
        <LinkedInCard photo={false} />
      </Reveal>
    </section>
  )
}
