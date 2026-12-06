/** “Process”: centred heading, three white step cards (r24) with muted numbers, then the CTA. */
import { webProcess } from "@/content/v3/web-design-christchurch"

import { Button } from "../button"
import { SectionHeading } from "../section-heading"

export function Process() {
  return (
    <section aria-labelledby="lx-process-title" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col items-center gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-process-title" header={webProcess.header} />
        <ol className="grid w-full grid-cols-1 gap-3 min-[810px]:grid-cols-3">
          {webProcess.steps.map((step) => (
            <li key={step.id} className="flex flex-col gap-10 rounded-lx-card bg-lx-surface p-6 min-[1200px]:gap-20 min-[1200px]:p-8">
              <span aria-hidden="true" className="lx-h2 text-lx-muted">
                {step.number}
              </span>
              <div className="flex flex-col gap-3">
                <h3 className="lx-title-l text-lx-text">{step.title}</h3>
                <p className="lx-body text-lx-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <Button label={webProcess.button.label} href={webProcess.button.href} variant="primary" />
      </div>
    </section>
  )
}
