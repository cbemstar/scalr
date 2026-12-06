/** FAQ section — the home FAQ layout (heading column + accordion cards), fed by page data. */
import type { FaqSectionContent } from "@/content/v3/ai-consulting"

import { AccordionItem } from "../accordion"
import { SectionHeading } from "../section-heading"

export function FaqSection({ content, id = "lx-faq-title" }: { content: FaqSectionContent; id?: string }) {
  return (
    <section aria-labelledby={id} className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start">
        <SectionHeading
          id={id}
          header={content.header}
          align="left"
          maxWidth={600}
          className="min-[1200px]:flex-1"
        />
        <ul className="flex w-full flex-col gap-3 min-[1200px]:max-w-[660px] min-[1200px]:flex-1">
          {content.items.map((item) => (
            <li key={item.id}>
              <AccordionItem variant="faq" title={item.question}>
                <p className="lx-body pb-6 text-lx-muted">{item.answer}</p>
              </AccordionItem>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
