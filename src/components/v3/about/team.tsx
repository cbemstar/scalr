/**
 * “Who you'll work with” — the reference's Our Team layout: sticky heading column (top 96px,
 * desktop only) beside a 600px grid of 294×407 cards (gap 12). Scalr is one person, so the grid
 * holds the founder card plus three honest fact cards instead of invented team members.
 * Below 1200px: heading, then one card per row (portrait ~350×485 on phones).
 */
import Image from "next/image"

import { aboutTeam, type TeamCard } from "@/content/v3/about"
import { cn } from "@/lib/utils"

import { RollLink } from "../button"
import { SectionHeading } from "../section-heading"

export function AboutTeam() {
  return (
    <section aria-labelledby="lx-about-team-title" className="lx-container">
      <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start">
        <div className="min-[1200px]:sticky min-[1200px]:top-24 min-[1200px]:flex-1">
          <SectionHeading id="lx-about-team-title" header={aboutTeam.header} align="left" maxWidth={600} />
        </div>
        <div className="flex w-full justify-center min-[1200px]:flex-1">
          <ul className="grid w-full max-w-[600px] grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
            {aboutTeam.cards.map((card) => (
              <li key={card.kind === "person" ? card.name : card.title} className="flex">
                <TeamCardView card={card} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function TeamCardView({ card }: { card: TeamCard }) {
  const shell = "relative flex w-full overflow-hidden rounded-lx-card min-[1200px]:h-[407px]"

  if (card.kind === "person") {
    return (
      <figure
        data-placeholder={card.placeholder || undefined}
        className={cn(shell, "isolate aspect-[350/485] flex-col justify-end bg-lx-ink min-[1200px]:aspect-auto")}
      >
        <Image
          src={card.image.src}
          alt={card.image.alt}
          fill
          sizes="(min-width: 1200px) 294px, (min-width: 810px) 600px, calc(100vw - 40px)"
          className="-z-10 object-cover"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[100px] bg-[image:var(--lx-image-fade)]" />
        <figcaption className="flex flex-col gap-2 p-6">
          <span className="lx-title-m text-white">{card.name}</span>
          <span className="lx-small font-medium text-lx-on-dark min-[1200px]:font-normal">{card.role}</span>
        </figcaption>
      </figure>
    )
  }

  return (
    <div className={cn(shell, "flex-col justify-between gap-10 bg-lx-surface p-6")}>
      <h3 className="lx-title-l text-lx-text">{card.title}</h3>
      <div className="flex flex-col items-start gap-3">
        <p className="lx-body text-lx-muted">{card.body}</p>
        {card.link ? (
          <RollLink
            label={card.link.label}
            href={card.link.href}
            external={card.link.external}
            className="lx-body font-medium text-lx-accent"
          />
        ) : null}
      </div>
    </div>
  )
}
