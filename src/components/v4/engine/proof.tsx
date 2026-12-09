/**
 * /v4/monthly-support — 6. Proof: the section intro (I use the same set-up), an ink card with
 * the three proof points (the last links to the home strengths, /v4#strengths) and the LinkedIn card under it, and three real LinkedIn recommendations quoted verbatim from
 * src/content/shared/testimonials.ts (a client first), then the source footnote.
 */
import Link from "next/link"

import { initials, recommendations, type Recommendation } from "@/content/shared/testimonials"
import { engineProof as p } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { ArrowRight, TrendingUp } from "../icons"
import { LinkedInCard, RecommendationsNote } from "../linkedin-card"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

const quoteIds = ["jeremy-caird", "matt-innes", "chris-flack"] as const

function Person({ r }: { r: Recommendation }) {
  return (
    <figcaption className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-12 shrink-0 items-center justify-center rounded-sk-pill bg-sk-ink text-[15px] font-semibold tracking-[0.02em] text-white"
      >
        {initials(r.name)}
      </span>
      <span className="min-w-0">
        <span className="sk-body-l block">{r.name}</span>
        <span className="sk-small block text-sk-muted">
          {r.role} · {r.relationship}, {r.date}
        </span>
      </span>
    </figcaption>
  )
}

export function EngineProof() {
  const quotes = quoteIds
    .map((id) => recommendations.find((r) => r.id === id))
    .filter((r): r is Recommendation => Boolean(r))

  return (
    <section aria-labelledby="proof-title" className="sk-container sk-section">
      <SectionIntro label={p.label} title={p.title} lead={p.body} titleId="proof-title" />

      <div className="mt-12 grid gap-4 min-[1200px]:mt-16 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-x-16 min-[1200px]:gap-y-8">
        <Reveal className="min-[1200px]:sticky min-[1200px]:top-28 min-[1200px]:row-span-2 min-[1200px]:self-start">
          <div className="sk-on-dark relative flex flex-col gap-8 overflow-hidden rounded-sk-large bg-sk-ink p-8 text-sk-paper min-[810px]:p-10">
            <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-30" />
            <TrendingUp className="relative size-8 text-sk-note" />
            <ul className="relative flex flex-col">
              {p.points.map((pt, i) => (
                <li key={pt} className={cn("flex gap-5 py-5", i > 0 && "border-t border-sk-line-dark")}>
                  <span aria-hidden="true" className="sk-label pt-1.5 text-sk-muted-dark">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="sk-h5">{pt}</span>
                </li>
              ))}
            </ul>
            <Link
              href={p.strengths.link.href}
              className="group sk-label relative -mt-4 inline-flex min-h-11 w-fit items-center gap-2 text-sk-note underline decoration-1 underline-offset-4 hover:text-white"
            >
              {p.strengths.link.label}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <LinkedInCard layout="stack" className="mt-4" />
        </Reveal>

        <ul className="grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:gap-6">
          {quotes.map((r, i) => (
            <Reveal as="li" key={r.id} delay={0.15 + i * 0.1} className={cn(i === 0 && "min-[810px]:col-span-2")}>
              <figure className="flex h-full flex-col justify-between gap-8 rounded-sk-card bg-sk-surface p-6 min-[810px]:p-8">
                <blockquote>
                  <p className={i === 0 ? "sk-body-l" : "sk-body"}>“{r.quote}”</p>
                </blockquote>
                <Person r={r} />
              </figure>
            </Reveal>
          ))}
        </ul>
        <RecommendationsNote className="min-[1200px]:col-start-2" />
      </div>
    </section>
  )
}
