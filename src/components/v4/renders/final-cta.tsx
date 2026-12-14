/**
 * /ai-renders — 8. Final CTA: the large white card from the monthly-support close.
 */
import { rendersFinalCta as f } from "@/content/v4/renders"

import { Button } from "../button"
import { Reveal } from "../reveal"

export function RendersFinalCta() {
  return (
    <section aria-labelledby="renders-final-title" className="sk-container sk-section">
      <Reveal>
        <div className="flex flex-col gap-8 rounded-sk-hero bg-sk-surface p-6 min-[810px]:p-12 min-[1200px]:p-16">
          <h2 id="renders-final-title" className="sk-h1 max-w-[820px]">
            {f.title}
          </h2>
          <p className="sk-lead max-w-[640px] text-sk-muted">{f.body}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button href={f.cta.href} label={f.cta.label} className="min-w-[260px]" />
            <Button href={f.secondary.href} label={f.secondary.label} variant="light" className="border border-sk-line" />
          </div>
        </div>
      </Reveal>
    </section>
  )
}
