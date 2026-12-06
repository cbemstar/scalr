/**
 * 11. FAQ (STORCK): label + H2 on the left (sticky on desktop), five accordion items on the
 * right, then the “Questions before we start?” card with a book-a-call button.
 */
import Image from "next/image"

import { faq, hero } from "@/content/v4/home"
import { faqs } from "@/content/v4/faq"

import { Accordion } from "../accordion"
import { Button } from "../button"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="sk-container sk-section">
      <div className="grid gap-10 min-[1200px]:grid-cols-[minmax(0,560fr)_minmax(0,817fr)] min-[1200px]:gap-8">
        <div className="flex flex-col gap-6 min-[1200px]:sticky min-[1200px]:top-28 min-[1200px]:self-start">
          <Reveal y={-40} delay={0}>
            <BracketLabel>{faq.intro.label}</BracketLabel>
          </Reveal>
          <Reveal>
            <h2 id="faq-title" className="sk-h2 max-w-[440px]">
              {faq.intro.title}
            </h2>
          </Reveal>
        </div>
        <div className="flex flex-col gap-2.5">
          <Reveal delay={0.1}>
            <Accordion items={faqs} />
          </Reveal>
          <Reveal delay={0.2}>
            <div className="flex flex-col gap-6 rounded-sk-card bg-sk-surface p-6 min-[810px]:p-8">
              <div className="flex flex-col gap-2">
                <h3 className="sk-h4">{faq.side.title}</h3>
                <p className="sk-body-l text-sk-muted">{faq.side.body}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Image
                  src={hero.card.image.src}
                  alt={hero.card.image.alt}
                  width={48}
                  height={48}
                  sizes="48px"
                  className="size-12 rounded-sk-pill object-cover"
                />
                <Button href={faq.side.cta.href} label={faq.side.cta.label} />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
