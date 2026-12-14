"use client"

/**
 * /ai-renders — 2. Before & after: the Craftwork compare slider (src/components/v4/craftwork/
 * compare-slider.tsx) on a white card per example, plus a note while photoreal pairs are pending.
 */
import { rendersExamples as e } from "@/content/v4/renders"

import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
  CompareSliderLabel,
} from "../craftwork/compare-slider"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function RendersExamples() {
  return (
    <section id="examples" aria-labelledby="examples-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={e.label} title={e.title} lead={e.lead} titleId="examples-title" />
      <div className="mt-12 flex flex-col gap-6 min-[1200px]:mt-16">
        {e.items.map((item) => (
          <Reveal key={item.id}>
            <figure className="rounded-sk-hero bg-sk-surface p-2">
              <CompareSlider
                defaultValue={50}
                aria-label={`${item.title}: drag to compare`}
                className="aspect-[4/3] bg-[#f6f6f4] min-[810px]:aspect-[16/10]"
              >
                <CompareSliderAfter>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.after.src} alt={item.after.alt} draggable={false} className="!object-contain" />
                </CompareSliderAfter>
                <CompareSliderBefore className="bg-[#f6f6f4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.before.src} alt={item.before.alt} draggable={false} className="!object-contain p-4" />
                </CompareSliderBefore>
                <CompareSliderHandle />
                <CompareSliderLabel side="before">{item.beforeLabel}</CompareSliderLabel>
                <CompareSliderLabel side="after">{item.afterLabel}</CompareSliderLabel>
              </CompareSlider>
              <figcaption className="flex flex-col gap-1 px-4 pt-5 pb-3 min-[810px]:flex-row min-[810px]:items-baseline min-[810px]:justify-between min-[810px]:px-6">
                <span className="sk-h5">{item.title}</span>
                <span className="sk-body text-sk-muted">{item.caption}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
        <p className="sk-body max-w-[720px] text-sk-muted">{e.note}</p>
      </div>
    </section>
  )
}
