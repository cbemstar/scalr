/** “What’s included”: the home Services dark accordion (no thumbnails), fed by page data. */
import { webIncluded } from "@/content/v3/web-design-christchurch"

import { AccordionItem } from "../accordion"
import { SectionHeading } from "../section-heading"

export function Included() {
  return (
    <section
      id="included"
      aria-labelledby="lx-included-title"
      className="lx-on-dark mt-[120px] scroll-mt-[58px] rounded-lx-banner bg-lx-ink px-5 py-[60px] min-[1200px]:mt-[200px] min-[1200px]:scroll-mt-[76px] min-[1200px]:px-10 min-[1200px]:py-[150px]"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col items-center gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-included-title" header={webIncluded.header} tone="dark" />
        <ul className="flex w-full flex-col gap-4 min-[1200px]:gap-6">
          {webIncluded.items.map((item, i) => (
            <li key={item.id} className="flex flex-col gap-4 min-[1200px]:gap-6">
              {i > 0 ? <hr aria-hidden="true" className="border-0 border-t border-lx-line-dark" /> : null}
              <AccordionItem
                variant="services"
                title={item.title}
                number={String(i + 1).padStart(2, "0")}
                defaultOpen={i === 0}
              >
                <div className="flex max-w-[760px] flex-col gap-4 pt-4 min-[1200px]:pt-6 min-[1200px]:pl-[160px] min-[1200px]:max-w-[920px]">
                  <p className="lx-body text-lx-on-dark">{item.summary}</p>
                  <ul aria-label="Includes" className="flex flex-wrap gap-2 min-[1200px]:gap-3">
                    {item.tags.map((tag) => (
                      <li
                        key={tag}
                        className="lx-small rounded-lx-pill px-3 py-1.5 text-white shadow-[inset_0_0_0_1px_var(--lx-text-muted)]"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </AccordionItem>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
