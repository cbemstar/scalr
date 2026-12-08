/**
 * About 3. Background (STORCK “Awards”: dark panel r24, giant dark-gradient title, a table of
 * Year | Client Name [tag] | Award). Here Karan's career timeline from LinkedIn, newest first
 * (`career` in strengths.ts) — no awards — then a link to the full profile. Phone: each row
 * stacks into a card-like block. Below, two LinkedIn recommendations (shared data).
 */
import { recommendations } from "@/content/shared/testimonials"
import { background } from "@/content/v4/about"
import { career, linkedinCta } from "@/content/v4/strengths"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { GiantTitle } from "../giant-title"
import { Reveal } from "../reveal"

export function AboutBackground() {
  const quotes = background.quoteIds
    .map((id) => recommendations.find((r) => r.id === id))
    .filter((r) => r !== undefined)

  return (
    <section aria-labelledby="background-title" className="sk-container sk-section">
      <div className="sk-on-dark relative overflow-hidden rounded-sk-large bg-sk-ink px-4 pt-10 pb-6 text-sk-paper min-[810px]:px-6 min-[1200px]:px-4 min-[1200px]:pt-[60px] min-[1200px]:pb-10">
        <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-25" />
        <GiantTitle as="p" decorative tone="dark" estimate={6.4} className="relative px-2 min-[1200px]:px-6">
          {background.title}
        </GiantTitle>
        <h2 id="background-title" className="sr-only">
          {background.srTitle}
        </h2>

        <Reveal className="relative mt-8 min-[1200px]:mt-12">
          <table className="w-full border-collapse text-left">
            <thead className="max-[809px]:sr-only">
              <tr className="sk-small text-sk-muted-dark">
                <th scope="col" className="w-[14%] px-2 pb-4 font-medium">
                  {background.columns.when}
                </th>
                <th scope="col" className="px-2 pb-4 font-medium">
                  {background.columns.role}
                </th>
                <th scope="col" className="w-[38%] px-2 pb-4 font-medium">
                  {background.columns.detail}
                </th>
              </tr>
            </thead>
            <tbody>
              {career.map((r) => (
                <tr
                  key={`${r.when}-${r.org}`}
                  className="border-t border-sk-line-dark max-[809px]:flex max-[809px]:flex-col max-[809px]:gap-2 max-[809px]:py-5"
                >
                  <td className="sk-label px-2 text-sk-note min-[810px]:py-7 min-[810px]:align-top min-[810px]:pt-[2.15rem]">{r.when}</td>
                  <th scope="row" className="px-2 text-left font-semibold min-[810px]:py-7 min-[810px]:align-top">
                    <span className="block text-[clamp(22px,1rem+0.9vw,32px)] leading-[1.2] tracking-[-0.02em] text-balance">
                      {r.role}
                    </span>
                    <span className="sk-body mt-1 block font-medium text-sk-muted-dark">{r.org}</span>
                  </th>
                  <td className={cn("sk-body px-2 text-sk-paper/90 min-[810px]:py-7 min-[810px]:align-top", !r.detail && "max-[809px]:hidden")}>
                    {r.detail ?? <span aria-hidden="true" className="text-sk-muted-dark">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <div className="relative mt-6 border-t border-sk-line-dark px-2 pt-6">
          <Button href={linkedinCta.href} external label={linkedinCta.label} variant="light" />
        </div>

        <ul className="relative mt-8 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-10 min-[1200px]:gap-8">
          {quotes.map((q, i) => (
            <Reveal as="li" key={q.id} delay={0.1 + i * 0.1}>
              <figure className="flex h-full flex-col justify-between gap-6 rounded-sk-card bg-sk-dark-4 p-6 min-[1200px]:p-8">
                <blockquote>
                  <p className="sk-body-l">“{q.quote}”</p>
                </blockquote>
                <figcaption className="sk-small text-sk-muted-dark">
                  <span className="text-sk-paper">{q.name}</span> · {q.role} · {q.relationship}, {q.date}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
