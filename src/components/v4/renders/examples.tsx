"use client"

/**
 * /renders — 2. Before & after: the Craftwork compare slider (src/components/v4/craftwork/
 * compare-slider.tsx) on a white card per example. Pairs are in src/content/v4/render-examples.json.
 * A pair without a render yet is hidden on the live site; on preview deployments it shows its
 * drawing with a "render pending" panel so the layout can be reviewed (see docs/renders/SETUP.md).
 * The button in each card's corner opens the same full-screen viewer as the gallery (zoom to 3x,
 * drag to pan, plan and render alone or side by side).
 */
import { useState } from "react"
import { Maximize2 } from "lucide-react"

import { readyExamples, pendingExamples, rendersExamples as e } from "@/content/v4/renders"

import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
  CompareSliderLabel,
} from "../craftwork/compare-slider"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { Viewer, type View, type ViewerItem } from "./gallery"

/** The gallery pairs keep a full-resolution copy beside each image; the others are shown as they are. */
const fullSrc = (src: string) => (src.includes("/gallery/") ? src.replace(/\.webp$/, "-full.webp") : src)

export function RendersExamples({ showPending = false }: { showPending?: boolean }) {
  const pending = showPending ? pendingExamples() : []
  const ready = readyExamples()
  const [open, setOpen] = useState<{ index: number; view: View } | null>(null)
  const viewerItems: ViewerItem[] = ready.map((item) => ({
    title: item.title,
    drawing: item.before,
    render: item.after,
    drawingLabel: item.beforeLabel,
    renderLabel: item.afterLabel,
  }))
  return (
    <section id="examples" aria-labelledby="examples-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={e.label} title={e.title} lead={e.lead} titleId="examples-title" />
      <div className="mt-12 flex flex-col gap-6 min-[1200px]:mt-16">
        {/* Two per row from 1024px so a laptop screen shows a pair at once; an odd last one sits centred. */}
        <div className="grid gap-6 min-[1024px]:grid-cols-2">
          {ready.map((item, i) => (
            <Reveal
              key={item.id}
              className={
                ready.length % 2 === 1 && i === ready.length - 1
                  ? "min-[1024px]:col-span-2 min-[1024px]:mx-auto min-[1024px]:w-[calc(50%-12px)]"
                  : undefined
              }
            >
              <figure className="flex h-full flex-col rounded-sk-hero bg-sk-surface p-2">
                <div className="relative">
                  <CompareSlider
                    defaultValue={50}
                    aria-label={`${item.title}: drag to compare`}
                    className="bg-[#f6f6f4]"
                    style={{ aspectRatio: "3 / 2" }}
                  >
                    <CompareSliderAfter>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.after!.src}
                        alt={item.after!.alt}
                        draggable={false}
                        className={item.after!.src.endsWith(".svg") ? "!object-contain" : undefined}
                      />
                    </CompareSliderAfter>
                    <CompareSliderBefore className="bg-[#f6f6f4]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.before.src}
                        alt={item.before.alt}
                        draggable={false}
                        className={item.aligned ? undefined : "!object-contain p-4"}
                      />
                    </CompareSliderBefore>
                    <CompareSliderHandle />
                    <CompareSliderLabel side="before">{item.beforeLabel}</CompareSliderLabel>
                    <CompareSliderLabel side="after">{item.afterLabel}</CompareSliderLabel>
                  </CompareSlider>
                  <button
                    type="button"
                    onClick={() => setOpen({ index: i, view: "render" })}
                    aria-label={`View ${item.title} full size`}
                    className="absolute right-3 bottom-3 z-20 flex size-10 items-center justify-center rounded-full bg-white/95 text-sk-ink shadow-[0_6px_20px_rgb(0_0_0/0.18)] transition-transform hover:scale-105 focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
                  >
                    <Maximize2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <figcaption className="flex flex-col gap-1 px-4 pt-5 pb-3">
                  <span className="sk-h5">{item.title}</span>
                  <span className="sk-body text-sk-muted">{item.caption}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        {pending.length > 0 ? (
          <div className="grid gap-6 min-[1200px]:grid-cols-2">
            {pending.map((item) => (
              <figure key={item.id} className="rounded-sk-hero bg-sk-surface p-2">
                <div className="grid overflow-hidden rounded-sk-large ring-1 ring-sk-line min-[810px]:grid-cols-2">
                  <div className="relative bg-[#f6f6f4]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.before.src} alt={item.before.alt} className="aspect-[4/3] w-full object-contain p-3" />
                    <span className="sk-label absolute top-3 left-3 rounded-sk-pill bg-sk-ink/75 px-3 py-2 text-white">
                      {item.beforeLabel}
                    </span>
                  </div>
                  <div className="sk-on-dark flex flex-col justify-end gap-2 bg-sk-ink p-5 text-sk-paper">
                    <span className="sk-label text-sk-note">{item.afterLabel} · pending</span>
                    <span className="sk-small text-sk-muted-dark">
                      Preview only: made by scripts/render-examples.mjs once the Gemini key is set.
                    </span>
                  </div>
                </div>
                <figcaption className="flex flex-col gap-1 px-4 pt-5 pb-3">
                  <span className="sk-h5">{item.title}</span>
                  <span className="sk-body text-sk-muted">{item.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}
        {e.walkthrough ? (
          <Reveal>
            <figure className="rounded-sk-hero bg-sk-surface p-2">
              {/* Muted, looping and inline so it can autoplay; controls give pause, sound and full screen. */}
              <video
                src={e.walkthrough.src}
                poster={e.walkthrough.poster}
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
                aria-label={`${e.walkthrough.title}: ${e.walkthrough.caption}`}
                className="aspect-video w-full rounded-sk-large bg-sk-ink object-cover"
              />
              <figcaption className="flex flex-col gap-1 px-4 pt-5 pb-3">
                <span className="sk-h5">{e.walkthrough.title}</span>
                <span className="sk-body text-sk-muted">{e.walkthrough.caption}</span>
              </figcaption>
            </figure>
          </Reveal>
        ) : null}
        <p className="sk-body max-w-[720px] text-sk-muted">{e.note} Tap the corner button on any example to zoom in.</p>
      </div>
      {open && viewerItems.length > 0 ? (
        <Viewer
          items={viewerItems}
          index={Math.min(open.index, viewerItems.length - 1)}
          view={open.view}
          onIndex={(index) => setOpen((o) => (o ? { ...o, index } : o))}
          onView={(view) => setOpen((o) => (o ? { ...o, view } : o))}
          onClose={() => setOpen(null)}
          fullSrc={fullSrc}
        />
      ) : null}
    </section>
  )
}
