/** FAQ: heading column (660) + six accordion cards (660). Stacked below 1200px. */
import { faqSection } from "@/content/v3/home"
import { faqs } from "@/content/v3/faq"

import { AccordionItem } from "../accordion"
import { SectionHeading } from "../section-heading"

export function Faq() {
  return (
    <section
      aria-labelledby="lx-faq-title"
      className="lx-container pt-[120px] min-[1200px]:pt-[200px]"
    >
      <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start">
        <SectionHeading
          id="lx-faq-title"
          header={faqSection}
          align="left"
          maxWidth={600}
          className="min-[1200px]:flex-1"
        />
        <ul className="flex w-full flex-col gap-3 min-[1200px]:max-w-[660px] min-[1200px]:flex-1">
          {faqs.map((item) => (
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
