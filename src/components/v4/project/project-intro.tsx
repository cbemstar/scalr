/**
 * Project 1. Intro (STORCK work-brightly): the project name as the h1, then the 2-column block —
 * `[ INTRODUCTION ]` | H3 description and bordered meta rows (label left, H6 value right).
 * Only fields we actually know are shown: client, industry, what it's built with, the service
 * pages for that kind of work, live site.
 * No year or timeline (not published for these projects).
 */
import Link from "next/link"

import { displayDomain, type Project } from "@/content/v4/projects"
import { projectPage } from "@/content/v4/work"

import { ArrowRight } from "../icons"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

export function ProjectIntro({ project }: { project: Project }) {
  const m = projectPage.meta
  const rows: { label: string; value: React.ReactNode }[] = [
    { label: m.client, value: project.name },
    { label: m.industry, value: project.sector },
    { label: m.builtWith, value: project.stack.join(", ") },
    ...(project.services
      ? [
          {
            label: m.services,
            value: (
              <span className="flex flex-wrap gap-x-5 min-[810px]:justify-end">
                {project.services.map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className="inline-flex min-h-11 items-center underline decoration-sk-line decoration-1 underline-offset-4 transition-colors hover:decoration-sk-ink"
                  >
                    {s.label}
                  </Link>
                ))}
              </span>
            ),
          },
        ]
      : []),
    {
      label: m.liveSite,
      value: (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-11 items-center gap-2 underline decoration-sk-line decoration-1 underline-offset-4 transition-colors hover:decoration-sk-ink"
        >
          {displayDomain(project.liveUrl)}
          <ArrowRight className="size-4 -rotate-45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    },
  ]

  return (
    <header className="sk-container pt-[116px] min-[810px]:pt-[132px] min-[1200px]:pt-[124px]">
      <Reveal delay={0.05}>
        <h1 className="sk-h1">{project.name}</h1>
      </Reveal>
      <div className="grid gap-6 pt-12 pb-[var(--sk-section-y)] min-[810px]:gap-8 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16 min-[1200px]:pt-[100px]">
        <Reveal y={-40} delay={0}>
          <BracketLabel>{projectPage.introLabel}</BracketLabel>
        </Reveal>
        <div className="flex min-w-0 flex-col gap-8">
          <Reveal delay={0.15}>
            <p className="sk-h3">{project.description}</p>
          </Reveal>
          <Reveal delay={0.3}>
            <dl className="border-t border-sk-line">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className="flex flex-col gap-1 border-b border-sk-line py-4 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between min-[810px]:gap-6 min-[810px]:py-3"
                >
                  <dt className="sk-small text-sk-muted min-[810px]:text-[16px]">{r.label}</dt>
                  <dd className="sk-h6 min-[810px]:min-h-11 min-[810px]:content-center min-[810px]:text-right">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </header>
  )
}
