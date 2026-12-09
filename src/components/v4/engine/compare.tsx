/**
 * /v4/monthly-support — 7. Compare: “the usual way” vs “Monthly support”. From 810px a real table (caption,
 * column and row headers with scope) in a white card with the monthly-support column on ink; on phones
 * the same rows as stacked cards (the table is display:none there, so nothing is read twice).
 */
import { engineCompare as c } from "@/content/v4/engine"

import { CheckCircle, Close } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function EngineCompare() {
  const [usualLabel, engineLabel] = c.columns
  return (
    <section aria-labelledby="compare-title" className="sk-container sk-section">
      <SectionIntro label={c.label} title={c.title} titleId="compare-title" />

      {/* Tablet + desktop: table */}
      <Reveal delay={0.2} className="mt-12 hidden min-[810px]:block min-[1200px]:mt-16">
        <div className="overflow-hidden rounded-sk-large bg-sk-surface p-2">
          <table className="w-full border-separate border-spacing-0 text-left">
            <caption className="sr-only">{c.title}</caption>
            <colgroup>
              <col className="w-[24%]" />
              <col className="w-[38%]" />
              <col className="w-[38%]" />
            </colgroup>
            <thead>
              <tr>
                <td className="p-6" />
                <th scope="col" className="sk-label p-6 align-bottom text-sk-muted">
                  {usualLabel}
                </th>
                <th scope="col" className="sk-label rounded-t-sk-panel bg-sk-ink p-6 align-bottom text-sk-note">
                  {engineLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {c.rows.map((r, i) => {
                const isLast = i === c.rows.length - 1
                return (
                  <tr key={r.topic}>
                    <th scope="row" className="sk-h6 border-t border-sk-line p-6 align-top">
                      {r.topic}
                    </th>
                    <td className="sk-body-l border-t border-sk-line p-6 align-top text-sk-muted">
                      <span className="flex items-start gap-3">
                        <Close className="mt-1 size-4 shrink-0" strokeWidth={2} />
                        {r.usual}
                      </span>
                    </td>
                    <td
                      className={`sk-body-l border-t border-sk-line-dark bg-sk-ink p-6 align-top text-sk-paper ${isLast ? "rounded-b-sk-panel" : ""}`}
                    >
                      <span className="flex items-start gap-3">
                        <CheckCircle className="mt-1 size-4 shrink-0 text-sk-note" />
                        {r.engine}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Reveal>

      {/* Phone: stacked cards */}
      <ul className="mt-12 flex flex-col gap-4 min-[810px]:hidden">
        {c.rows.map((r, i) => (
          <Reveal as="li" key={r.topic} delay={0.1 + i * 0.05}>
            <article className="flex flex-col gap-2 rounded-sk-large bg-sk-surface p-2">
              <h3 className="sk-h6 px-4 pt-4">{r.topic}</h3>
              <dl className="flex flex-col gap-2">
                <div className="flex flex-col gap-2 px-4 pt-2 pb-4">
                  <dt className="sk-label text-sk-muted">{usualLabel}</dt>
                  <dd className="sk-body-l flex items-start gap-3 text-sk-muted">
                    <Close className="mt-1 size-4 shrink-0" strokeWidth={2} />
                    {r.usual}
                  </dd>
                </div>
                <div className="sk-on-dark flex flex-col gap-2 rounded-sk-panel bg-sk-ink p-4">
                  <dt className="sk-label text-sk-note">{engineLabel}</dt>
                  <dd className="sk-body-l flex items-start gap-3 text-sk-paper">
                    <CheckCircle className="mt-1 size-4 shrink-0 text-sk-note" />
                    {r.engine}
                  </dd>
                </div>
              </dl>
            </article>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
