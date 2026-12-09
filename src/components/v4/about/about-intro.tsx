/**
 * About 1. Intro (STORCK `[ MEET THE TEAM ]`): h1 + 22px lead in the 845px column with three
 * sticky notes under it (the middle one tilted −3°). Karan’s photo lives in the people section
 * below; the intro aside is the intro-call phone line (as on /v4/blog).
 */
import { aboutPage } from "@/content/v4/about"
import { blogPage } from "@/content/v4/blog"
import { cn } from "@/lib/utils"

import { PageHeader } from "../page-header"
import { Reveal } from "../reveal"
import { StickyNote } from "../sticky-note"

export function AboutIntro() {
  const a = aboutPage
  return (
    <PageHeader label={a.intro.label} title={a.intro.title} lead={a.intro.lead}
      aside={
        <Reveal fade delay={0.4} className="flex flex-col gap-1">
          <p className="sk-body">{blogPage.call.eyebrow}</p>
          <a
            href={blogPage.call.href}
            className="w-fit text-[25px] leading-[1.4] font-semibold tracking-[-0.01em] decoration-1 underline-offset-4 transition-colors hover:text-sk-muted hover:underline"
          >
            {blogPage.call.label}
          </a>
        </Reveal>
      }
    >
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
