/**
 * Render guides — a small comparison table: a real <table> from 810px and the same rows as stacked
 * cards on phones (the table is display:none there, so nothing is read twice). The first column is
 * the row's name. Used by /renders/cost, /renders/ai-accuracy and the guide on /renders/[slug].
 */
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

type GuideTableProps = {
  id: string
  label: string
  title: string
  lead?: string
  columns: readonly string[]
  /** One cell per column; the first is the row's name. */
  rows: readonly (readonly React.ReactNode[])[]
  /** Text under the table. */
  children?: React.ReactNode
}

export function GuideTable({ id, label, title, lead, columns, rows, children }: GuideTableProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={label} title={title} lead={lead} titleId={`${id}-title`} />

      <Reveal className="mt-12 hidden min-[810px]:block min-[1200px]:mt-16">
        <div className="overflow-hidden rounded-sk-large bg-sk-surface px-2 pb-2">
          <table className="w-full border-separate border-spacing-0 text-left">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} scope="col" className="sk-small px-6 pt-6 pb-4 align-bottom text-sk-muted">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((cells, i) => (
                <tr key={i}>
                  {cells.map((cell, j) =>
                    j === 0 ? (
                      <th key={j} scope="row" className="sk-h6 border-t border-sk-line p-6 align-top min-[1200px]:w-[36%]">
                        {cell}
                      </th>
                    ) : (
                      <td key={j} className="sk-body-l border-t border-sk-line p-6 align-top tabular-nums">
                        {cell}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      <ul className="mt-10 flex flex-col gap-2.5 min-[810px]:hidden">
        {rows.map((cells, i) => (
          <li key={i} className="flex flex-col gap-4 rounded-sk-card bg-sk-surface p-6">
            <h3 className="sk-h6">{cells[0]}</h3>
            {columns.length === 2 ? (
              <p className="sk-body text-sk-muted">{cells[1]}</p>
            ) : (
              <dl className="flex flex-col gap-3">
                {cells.slice(1).map((cell, j) => (
                  <div key={j} className="flex flex-col gap-1">
                    <dt className="sk-small text-sk-muted">{columns[j + 1]}</dt>
                    <dd className="sk-body-l tabular-nums">{cell}</dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>

      {children ? <div className="mt-6">{children}</div> : null}
    </section>
  )
}
