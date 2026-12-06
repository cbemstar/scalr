/**
 * “What I do”: the offer ladder in the home Services pattern — full-bleed dark panel, centred
 * header, numbered accordion (phase-1 AccordionItem; first item open, keyboard operable).
 * Each item: format line, summary, then deliverables and success measures as divided lists.
 */
import { aiOffer, type OfferStep } from "@/content/v3/ai-consulting"

import { AccordionItem } from "../accordion"
import { SectionHeading } from "../section-heading"

export function Offer() {
  return (
    <section
      id="offer"
      aria-labelledby="lx-offer-title"
      className="lx-on-dark mt-[120px] scroll-mt-[58px] rounded-lx-banner bg-lx-ink px-5 py-[60px] min-[1200px]:mt-[200px] min-[1200px]:scroll-mt-[76px] min-[1200px]:px-10 min-[1200px]:py-[150px]"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col items-center gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-offer-title" header={aiOffer.header} tone="dark" />
        <ol className="flex w-full flex-col gap-4 min-[1200px]:gap-6">
          {aiOffer.steps.map((step, i) => (
            <li key={step.id} className="flex flex-col gap-4 min-[1200px]:gap-6">
              {i > 0 ? <hr aria-hidden="true" className="border-0 border-t border-lx-line-dark" /> : null}
              <AccordionItem
                variant="services"
                title={step.title}
                number={String(i + 1).padStart(2, "0")}
                defaultOpen={i === 0}
              >
                <OfferDetail step={step} />
              </AccordionItem>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function OfferDetail({ step }: { step: OfferStep }) {
  return (
    <div className="flex flex-col gap-7 pt-4 min-[1200px]:gap-10 min-[1200px]:pt-6 min-[1200px]:pl-[160px]">
      <div className="flex max-w-[720px] flex-col items-start gap-4">
        <p className="lx-small rounded-lx-pill px-3 py-1.5 text-white shadow-[inset_0_0_0_1px_var(--lx-text-muted)]">
          {step.format}
        </p>
        <p className="lx-body text-lx-on-dark">{step.summary}</p>
      </div>
      <div className="grid gap-7 min-[810px]:grid-cols-2 min-[1200px]:gap-10">
        <DividedList title={aiOffer.labels.deliverables} items={step.deliverables} />
        <DividedList title={aiOffer.labels.measures} items={step.measures} />
      </div>
    </div>
  )
}

function DividedList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h4 className="lx-small font-medium text-white">{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item} className="lx-body border-t border-lx-line-dark py-3 text-lx-on-dark">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
