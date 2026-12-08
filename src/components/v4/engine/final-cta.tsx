/**
 * /v4/monthly-support — 12. Capacity + final CTA: a handwritten capacity note from Karan (sticky-note
 * yellow, pinned at an angle) overlapping a large white card with the closing question, body
 * and the audit-call button. The layout's shared contact block follows, so no form here.
 */
import Image from "next/image"

import { engineCapacity, engineFinalCta as f } from "@/content/v4/engine"

import { Button } from "../button"
import { Paperclip } from "../icons"
import { Reveal } from "../reveal"

export function EngineFinalCta() {
  return (
    <section aria-labelledby="final-title" className="sk-container sk-section">
      <div className="grid gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_400px] min-[1200px]:items-center min-[1200px]:gap-10">
        <Reveal>
          <div className="flex flex-col gap-8 rounded-sk-hero bg-sk-surface p-6 min-[810px]:p-12 min-[1200px]:p-16">
            <h2 id="final-title" className="sk-h1 max-w-[820px]">
              {f.title}
            </h2>
            <p className="sk-lead max-w-[640px] text-sk-muted">{f.body}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href={f.cta.href} label={f.cta.label} className="min-w-[260px]" />
              <Image
                src="/v3/brand/karan.jpg"
                alt="Karan, founder of Scalr"
                width={460}
                height={460}
                sizes="50px"
                className="size-[50px] rounded-sk-pill object-cover"
              />
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.3}>
          <aside
            aria-label="Capacity"
            className="relative mx-auto max-w-[400px] rounded-sk-card bg-sk-note p-8 pt-10 shadow-[0_14px_30px_-18px_rgb(0_0_0/0.4)] min-[1200px]:rotate-2"
          >
            <Paperclip className="absolute -top-3 right-8 h-12 w-5 text-sk-ink" />
            <p className="sk-hand text-[24px] leading-[1.45] text-sk-ink">{engineCapacity}</p>
            <p className="sk-label mt-6 text-sk-ink">— Karan</p>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
