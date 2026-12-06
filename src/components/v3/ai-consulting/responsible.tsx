/** “Responsible AI”: FAQ-style split — heading column left, white trust tiles (r12) right. */
import { aiResponsible } from "@/content/v3/ai-consulting"

import { ArrowUpRightIcon } from "../icons"
import { SectionHeading } from "../section-heading"

export function Responsible() {
  return (
    <section aria-labelledby="lx-responsible-title" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start">
        <SectionHeading
          id="lx-responsible-title"
          header={aiResponsible.header}
          align="left"
          maxWidth={600}
          className="min-[1200px]:sticky min-[1200px]:top-[116px] min-[1200px]:flex-1"
        />
        <ul className="flex w-full flex-col gap-3 min-[1200px]:max-w-[660px] min-[1200px]:flex-1">
          {aiResponsible.points.map((point) => (
            <li key={point.id} className="flex flex-col gap-3 rounded-lx-tile bg-lx-surface p-6">
              <h3 className="lx-title-m text-lx-text">{point.title}</h3>
              <p className="lx-body text-lx-muted">{point.body}</p>
              {point.link ? (
                <a
                  href={point.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lx-small inline-flex min-h-11 w-fit items-center gap-1.5 font-medium text-lx-accent underline decoration-lx-line underline-offset-4 transition-colors hover:decoration-current"
                >
                  {point.link.label}
                  <ArrowUpRightIcon size={16} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
