/**
 * About 1. Intro (STORCK `[ MEET THE TEAM ]`): h1 + 22px lead in the 845px column with three
 * sticky notes under it (the middle one tilted −3°); bottom-left the founders' polaroids — here
 * one polaroid of Karan with the hand-written “Founder of Scalr”.
 */
import Image from "next/image"

import { aboutPage } from "@/content/v4/about"
import { cn } from "@/lib/utils"

import { PageHeader } from "../page-header"
import { Reveal } from "../reveal"
import { StickyNote } from "../sticky-note"

function Polaroid() {
  const f = aboutPage.founder
  return (
    <Reveal delay={0.4} className="flex w-fit flex-col items-center gap-3">
      <figure className="w-[150px] -rotate-3 rounded-sk-button bg-sk-surface p-2 pb-1 shadow-[0_12px_30px_-12px_rgb(17_18_18/0.35)]">
        <Image
          src={f.image.src}
          alt={f.image.alt}
          width={268}
          height={268}
          sizes="134px"
          className="aspect-square w-full rounded-sk-pill object-cover"
        />
        <figcaption className="sk-small py-1.5 text-center">{f.name}</figcaption>
      </figure>
      <p className="sk-hand text-[20px] leading-none">{f.hand}</p>
    </Reveal>
  )
}

export function AboutIntro() {
  const a = aboutPage
  return (
    <PageHeader label={a.intro.label} title={a.intro.title} lead={a.intro.lead} aside={<Polaroid />}>
      <ul aria-label="Scalr at a glance" className="mt-2 grid gap-6 min-[810px]:grid-cols-3 min-[810px]:gap-4 min-[1200px]:gap-8">
        {a.notes.map((n, i) => (
          <Reveal as="li" key={n.value} delay={0.3 + i * 0.1}>
            <StickyNote icon={n.icon} curl={i === 1} className={cn(i === 1 && "min-[810px]:-rotate-3")}>
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-8 text-center">
                <p className="sk-stat">{n.value}</p>
                <p className="sk-hand text-[22px] leading-[1.35]">{n.label}</p>
                {"link" in n ? (
                  <a
                    href={n.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sk-small inline-flex min-h-11 items-center text-sk-ink/80 underline decoration-1 underline-offset-4 hover:text-sk-ink"
                  >
                    {n.link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </StickyNote>
          </Reveal>
        ))}
      </ul>
    </PageHeader>
  )
}
