/**
 * 2. About (STORCK “About us”): 2-column intro, then three sticky-note stat cards (the middle
 * one tilted −3°) — here sourced NZ AI-adoption figures, each with its source link. STORCK's
 * showreel lightbox is replaced by a real link to the process section further down.
 */
import Link from "next/link"

import { about } from "@/content/v4/home"
import { cn } from "@/lib/utils"

import { ArrowRight, Flag, Key, Paperclip, Target } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

const noteIcons = { flag: Flag, target: Target, key: Key } as const

function ApproachLink() {
  return (
    <Link href={about.approach.href} className="group flex w-fit flex-col items-center gap-2">
      <span className="flex size-20 items-center justify-center rounded-full bg-sk-ink text-white transition-transform duration-[var(--sk-duration-roll)] ease-[var(--sk-ease-spring)] group-hover:scale-110 group-focus-visible:scale-110">
        <ArrowRight className="size-7 rotate-90" />
      </span>
      <span className="sk-hand text-[22px] leading-none">{about.approach.label}</span>
    </Link>
  )
}

export function About() {
  return (
    <section aria-labelledby="about-title" className="sk-container sk-section">
      <SectionIntro
        label={about.intro.label}
        title={about.intro.title}
        lead={about.intro.lead}
        titleId="about-title"
        aside={
          <div className="hidden min-[1200px]:block">
            <ApproachLink />
          </div>
        }
      >
        <ul aria-label="AI and small business in New Zealand" className="mt-6 grid gap-6 min-[810px]:grid-cols-3 min-[810px]:gap-4 min-[1200px]:gap-8">
          {about.stats.map((s, i) => {
            const Icon = noteIcons[s.icon]
            return (
              <Reveal as="li" key={s.value} delay={0.2 + i * 0.1}>
                <figure
                  className={cn(
                    "relative flex h-full min-h-[262px] flex-col rounded-sk-card bg-sk-note text-sk-ink",
                    i === 1 && "min-[810px]:-rotate-3"
                  )}
                >
                  <div className="flex h-16 items-center justify-between rounded-t-sk-card bg-sk-note-band px-6">
                    <Icon className="size-6" />
                    <Paperclip className="-mt-3 h-12 w-5 self-start" />
                  </div>
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-6 text-center">
                    <p className="sk-stat">{s.value}</p>
                    <figcaption className="sk-hand text-[22px] leading-[1.35]">{s.label}</figcaption>
                  </div>
                  <a
                    href={s.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sk-small flex min-h-11 items-center justify-center gap-1 px-4 pb-3 text-center text-sk-ink/75 underline decoration-1 underline-offset-4 hover:text-sk-ink"
                  >
                    Source: {s.source.name}, {s.source.year}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {i === 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 size-9 rounded-tl-[14px] rounded-br-sk-card bg-gradient-to-br from-white to-sk-note-band shadow-[-2px_-2px_4px_rgb(0_0_0/0.06)]"
                    />
                  ) : null}
                </figure>
              </Reveal>
            )
          })}
        </ul>
        <div className="mt-4 min-[1200px]:hidden">
          <ApproachLink />
        </div>
      </SectionIntro>
    </section>
  )
}
