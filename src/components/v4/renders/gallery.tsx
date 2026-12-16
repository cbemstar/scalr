"use client"

/**
 * /renders — Gallery: more drawing-and-render pairs, filterable by type (street, interior,
 * aerial, 3D floor plan). Each card shows the render with its drawing inset; "Show drawing"
 * swaps them. Items are in src/content/v4/render-gallery.json. An item without a render is
 * hidden on the live site; on preview deployments it shows its drawing with "Render on its way",
 * so the layout can be checked before the renders arrive. The section is left out when there is
 * nothing to show.
 */
import { useState } from "react"
import Image from "next/image"

import { rendersGallery as g, type RenderGalleryItem, type RenderGalleryType } from "@/content/v4/renders"
import { cn } from "@/lib/utils"

import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

function Card({ item }: { item: RenderGalleryItem }) {
  const [drawing, setDrawing] = useState(false)
  const showDrawing = drawing || !item.render
  const main = showDrawing ? item.drawing : item.render!
  return (
    <figure className="flex h-full flex-col rounded-sk-hero bg-sk-surface p-2">
      <div className="relative aspect-[3/2] overflow-hidden rounded-sk-large bg-white ring-1 ring-sk-line">
        <Image
          src={main.src}
          alt={main.alt}
          fill
          sizes="(min-width: 1200px) 33vw, (min-width: 810px) 50vw, 100vw"
          className={showDrawing ? "object-contain p-3" : "object-cover"}
        />
        {item.render ? (
          <button
            type="button"
            onClick={() => setDrawing((d) => !d)}
            aria-pressed={drawing}
            className="group absolute bottom-3 left-3 flex items-center gap-2 rounded-sk-panel bg-white/95 p-1.5 pr-3 shadow-[0_6px_20px_rgb(0_0_0/0.18)] focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
          >
            <span className="relative block h-12 w-[72px] overflow-hidden rounded-[8px] bg-white ring-1 ring-sk-line">
              <Image
                src={drawing ? item.render.src : item.drawing.src}
                alt=""
                fill
                sizes="72px"
                className={drawing ? "object-cover" : "object-contain p-0.5"}
              />
            </span>
            <span className="sk-small text-sk-ink">{drawing ? "Show render" : "Show drawing"}</span>
          </button>
        ) : (
          <span className="sk-label absolute top-3 left-3 rounded-sk-pill bg-sk-note px-3 py-2 text-sk-ink">Render on its way</span>
        )}
      </div>
      <figcaption className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-3">
        <span className="sk-h5">{item.title}</span>
        <span className="sk-body text-sk-muted">{item.caption}</span>
        <span className="sk-small mt-auto pt-2 text-sk-muted">Made from a sample drawing</span>
      </figcaption>
    </figure>
  )
}

export function RendersGallery({ showPending = false }: { showPending?: boolean }) {
  const items = g.items.filter((i) => i.render || showPending)
  const types = g.types.filter((t) => items.some((i) => i.type === t.id))
  const [type, setType] = useState<RenderGalleryType | "all">("all")
  if (items.length === 0) return null
  const shown = type === "all" ? items : items.filter((i) => i.type === type)
  const chip = (active: boolean) =>
    cn(
      "sk-small rounded-sk-pill px-4 py-2.5 transition-colors focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none",
      active ? "bg-sk-ink text-white" : "bg-sk-surface text-sk-ink hover:bg-sk-line"
    )

  return (
    <section aria-labelledby="gallery-title" className="sk-container sk-section">
      <SectionIntro label={g.label} title={g.title} lead={g.lead} titleId="gallery-title" />
      <Reveal className="mt-12 flex flex-col gap-6 min-[1200px]:mt-16">
        <div role="group" aria-label="Filter examples by type" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")} className={chip(type === "all")}>
            All ({items.length})
          </button>
          {types.map((t) => (
            <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setType(t.id)} className={chip(type === t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <ul className="grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-3">
          {shown.map((item) => (
            <li key={item.id}>
              <Card item={item} />
            </li>
          ))}
        </ul>
        <p className="sk-small text-sk-muted">{g.note}</p>
      </Reveal>
    </section>
  )
}
