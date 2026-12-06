/** “Why Webflow”: split heading + four white reason cards (r24). */
import { webWhy } from "@/content/v3/web-design-christchurch"

import { SectionHeading } from "../section-heading"

export function WhyWebflow() {
  return (
    <section aria-labelledby="lx-why-title" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-why-title" header={webWhy.header} align="left" />
        <ul className="grid grid-cols-1 gap-3 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-4">
          {webWhy.reasons.map((reason) => (
            <li key={reason.id} className="flex flex-col gap-3 rounded-lx-card bg-lx-surface p-6 min-[1200px]:p-8">
              <h3 className="lx-title-l text-lx-text">{reason.title}</h3>
              <p className="lx-body text-lx-muted">{reason.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
