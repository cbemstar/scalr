/**
 * A written report at the top of a client's dashboard (lib/v4/client-report). The answer comes
 * first, then four numbers, then short sections: a heading beside white cards that hold a bar
 * chart, a table or a note. Everything is open, so it reads from top to bottom on a phone.
 */
import { BracketLabel } from "@/components/v4/section-intro"
import type { ClientReport as Report, ReportSection } from "@/lib/v4/client-report"
import { dayLabel } from "@/lib/v4/clients"
import { cn } from "@/lib/utils"

/** "21 Dec to 29 Dec 2026": the year once when both days share it. */
function period(from: string, to: string) {
  const start = dayLabel(from)
  return `${from.slice(0, 4) === to.slice(0, 4) ? start.replace(/ \d{4}$/, "") : start} to ${dayLabel(to)}`
}

function Chart({ chart }: { chart: NonNullable<ReportSection["chart"]> }) {
  const top = Math.max(...chart.rows.map((r) => r.value), 1)
  return (
    <figure className="flex flex-col gap-4 rounded-sk-card bg-sk-surface p-5 min-[810px]:p-7">
      <figcaption className="sk-h6">{chart.title}</figcaption>
      <ul className="flex flex-col gap-3.5">
        {chart.rows.map((r) => (
          <li key={r.label} className="flex flex-col gap-1.5 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-4">
            <span className={cn("sk-body min-[480px]:w-36 min-[480px]:shrink-0", r.main && "font-semibold")}>{r.label}</span>
            {/* The number sits just past the bar, so the bar can use all but its width. */}
            <span className="flex min-w-0 flex-1 items-center gap-2.5 pr-12">
              <span
                aria-hidden="true"
                className={cn("h-5 min-w-1 shrink-0 rounded-r-[4px]", r.main ? "bg-sk-accent" : "bg-sk-stone")}
                style={{ width: `${(r.value / top) * 100}%` }}
              />
              <span className="sk-body font-semibold tabular-nums">{r.value.toLocaleString("en-NZ")}</span>
            </span>
          </li>
        ))}
      </ul>
      {chart.note ? <p className="sk-small text-sk-muted">{chart.note}</p> : null}
    </figure>
  )
}

function Table({ table, title }: { table: NonNullable<ReportSection["table"]>; title: string }) {
  const last = table.columns.length - 1
  return (
    <div className="rounded-sk-card bg-sk-surface p-5 min-[810px]:p-7">
      <table className="sk-body w-full border-collapse text-left">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr className="sk-small text-sk-muted">
            {table.columns.map((c, i) => (
              <th key={i} scope="col" className={cn("pb-3 align-bottom font-medium", i > 0 && "pl-4 text-right")}>
                {c || <span className="sr-only">Measure</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className="border-t border-sk-line">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-3 align-top font-medium wrap-anywhere">
                    {cell}
                  </th>
                ) : (
                  <td key={i} className={cn("py-3 pl-4 text-right align-top whitespace-nowrap tabular-nums", i === last && "font-semibold")}>
                    {cell}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Section({ section }: { section: ReportSection }) {
  return (
    <section className="grid gap-5 border-t border-sk-line pt-8 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] min-[1000px]:gap-10 min-[1000px]:pt-10">
      <div className="flex flex-col gap-2">
        <h2 className="sk-h3">{section.title}</h2>
        {section.intro ? <p className="sk-body text-sk-muted">{section.intro}</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        {section.chart ? <Chart chart={section.chart} /> : null}
        {section.table ? <Table table={section.table} title={section.title} /> : null}
        {section.items.length ? (
          <ul className="flex flex-col gap-2">
            {section.items.map((it, i) => (
              <li key={i} className="flex flex-col gap-1.5 rounded-sk-card bg-sk-surface p-5 wrap-anywhere min-[810px]:p-7">
                {it.title ? <h3 className="sk-h6">{it.title}</h3> : null}
                <p className="sk-body">{it.text}</p>
              </li>
            ))}
          </ul>
        ) : null}
        {section.note ? <p className="sk-small px-1 pt-1 text-sk-muted">{section.note}</p> : null}
      </div>
    </section>
  )
}

export function ReportView({ report, business }: { report: Report; business: string }) {
  return (
    <article className="flex flex-col gap-10 min-[810px]:gap-14">
      <header className="flex flex-col gap-5">
        <BracketLabel>Google Ads · {business}</BracketLabel>
        <h1 className="sk-h2 max-w-[1000px] text-balance">{report.title}</h1>
        {report.intro ? <p className="sk-lead max-w-[820px]">{report.intro}</p> : null}
        <p className="sk-body text-sk-muted">{period(report.from, report.to)}</p>
      </header>

      {report.stats.length || report.takeaway ? (
        <div className="flex flex-col gap-6">
          {report.stats.length ? (
            <dl className="grid grid-cols-2 gap-2 min-[810px]:grid-cols-4">
              {report.stats.map((s) => (
                <div key={s.label} className="@container flex flex-col-reverse justify-end gap-2 rounded-sk-card bg-sk-surface p-5 min-[810px]:p-7">
                  <dt className="sk-small text-sk-muted">{s.label}</dt>
                  <dd className="sk-stat text-[clamp(26px,21cqw,48px)]">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {report.takeaway ? (
            <p className="sk-hand max-w-[640px] -rotate-1 bg-sk-note px-6 py-5 text-[26px] leading-[1.2] text-sk-ink min-[810px]:text-[30px]">
              {report.takeaway}
            </p>
          ) : null}
        </div>
      ) : null}

      {report.sections.map((s, i) => (
        <Section key={i} section={s} />
      ))}

      {report.footnote ? <p className="sk-small max-w-[820px] text-sk-muted">{report.footnote}</p> : null}
    </article>
  )
}
