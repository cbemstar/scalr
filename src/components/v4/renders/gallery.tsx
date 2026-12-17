"use client"

/**
 * /renders — Gallery: more drawing-and-render pairs, filterable by type (street, interior,
 * aerial, 3D floor plan). Each card shows the render with its drawing inset; "Show drawing"
 * swaps them. Tapping the image opens a full-screen viewer with the full-resolution files
 * (`<name>-full.webp` beside each image): render, drawing or both side by side, zoom in to 3x
 * and pan by scrolling or dragging, arrows to step through the examples, Esc to close.
 *
 * Items are in src/content/v4/render-gallery.json. An item without a render is hidden on the
 * live site; on preview deployments it shows its drawing with "Render on its way". The section
 * is left out when there is nothing to show.
 */
import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react"

import { rendersGallery as g, type RenderGalleryItem, type RenderGalleryType } from "@/content/v4/renders"
import { cn } from "@/lib/utils"

import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

/** The full-resolution file kept beside each gallery image. */
const full = (src: string) => src.replace(/\.webp$/, "-full.webp")

export type View = "render" | "drawing" | "both"

type ViewerImage = { src: string; alt: string }
/** One example in the viewer: a drawing, its render if made, and optional names for the two. */
export type ViewerItem = {
  title: string
  drawing: ViewerImage
  render?: ViewerImage | null
  drawingLabel?: string
  renderLabel?: string
}

function Card({ item, onOpen }: { item: RenderGalleryItem; onOpen: (view: View) => void }) {
  const [drawing, setDrawing] = useState(false)
  const showDrawing = drawing || !item.render
  const main = showDrawing ? item.drawing : item.render!
  return (
    <figure className="flex h-full flex-col rounded-sk-hero bg-sk-surface p-2">
      <div className="relative isolate aspect-[3/2] overflow-hidden rounded-sk-large bg-white ring-1 ring-sk-line [transform:translateZ(0)]">
        <button
          type="button"
          onClick={() => onOpen(showDrawing ? "drawing" : "render")}
          aria-label={`View ${item.title} larger`}
          className="group absolute inset-0 cursor-zoom-in focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
        >
          <Image
            src={main.src}
            alt={main.alt}
            fill
            sizes="(min-width: 1200px) 33vw, (min-width: 810px) 50vw, 100vw"
            className={cn("transition-transform duration-500 ease-[var(--sk-ease-out)] will-change-transform group-hover:scale-[1.03]", showDrawing ? "object-contain p-3" : "object-cover")}
          />
          <span className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-white/95 text-sk-ink shadow-[0_6px_20px_rgb(0_0_0/0.18)] transition-[background-color,transform] duration-200 group-hover:scale-105 group-hover:bg-white">
            <Maximize2 className="size-4" aria-hidden="true" />
          </span>
        </button>
        {item.render ? (
          <button
            type="button"
            onClick={() => setDrawing((d) => !d)}
            aria-pressed={drawing}
            className="absolute bottom-3 left-3 flex items-center gap-2 rounded-sk-panel bg-white/95 p-1.5 pr-3 shadow-[0_6px_20px_rgb(0_0_0/0.18)] transition-colors duration-200 hover:bg-white focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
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

const ZOOMS = [1, 1.5, 2, 3]

/**
 * Full-screen viewer shared by the gallery and the before-and-after examples. `fullSrc` maps an
 * image to the larger file to show (the gallery keeps `-full.webp` copies; the examples show
 * their own files).
 */
export function Viewer({
  items,
  index,
  view,
  onIndex,
  onView,
  onClose,
  fullSrc = full,
  caption = "Made from a sample drawing",
}: {
  items: ViewerItem[]
  index: number
  view: View
  onIndex: (i: number) => void
  onView: (v: View) => void
  onClose: () => void
  fullSrc?: (src: string) => string
  caption?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(0)
  const drag = useRef<{ x: number; y: number; left: number; top: number; el: HTMLElement } | null>(null)
  const item = items[index]
  const hasRender = Boolean(item.render)
  const drawingLabel = item.drawingLabel ?? "Drawing"
  const renderLabel = item.renderLabel ?? "Render"
  const shown: View = hasRender ? view : "drawing"
  // Each new example or view opens at its normal size.
  const step = useCallback(
    (d: number) => {
      setZoom(0)
      onIndex((index + d + items.length) % items.length)
    },
    [index, items.length, onIndex]
  )
  const changeView = (v: View) => {
    setZoom(0)
    onView(v)
  }

  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1)
      else if (e.key === "ArrowLeft") step(-1)
      else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(z + 1, ZOOMS.length - 1))
      else if (e.key === "-") setZoom((z) => Math.max(z - 1, 0))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [step])

  const panes = shown === "both" ? (["drawing", "render"] as const) : ([shown] as const)
  const scale = ZOOMS[zoom]
  const btn =
    "flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40 focus-visible:shadow-[inset_0_0_0_2px_#ffffff] focus-visible:outline-none"
  // Prev/next sit over the image, so they keep a dark fill (and white ring) on hover rather than
  // turning see-through like the toolbar buttons, which would hide the white chevron on a light image.
  const arrow =
    "absolute top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-sk-ink/80 text-white shadow-[0_6px_20px_rgb(0_0_0/0.35)] ring-1 ring-white/25 transition-[background-color,box-shadow] duration-200 hover:bg-sk-ink hover:ring-white/60 active:bg-sk-dark-2 focus-visible:shadow-[inset_0_0_0_2px_#ffffff] focus-visible:outline-none"
  const tab = (active: boolean) =>
    cn(
      "sk-small rounded-sk-pill px-4 py-2.5 transition-colors focus-visible:shadow-[inset_0_0_0_2px_#ffffff] focus-visible:outline-none",
      active ? "bg-white text-sk-ink" : "bg-white/10 text-white hover:bg-white/20"
    )

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label={`${item.title}, larger view`}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-sk-ink p-0 text-white backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 min-[810px]:px-6">
          <div className="min-w-0">
            <p className="sk-h5 truncate">{item.title}</p>
            <p className="sk-small text-white/60">
              {items.length > 1 ? `${index + 1} of ${items.length} · ` : ""}{caption}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasRender ? (
              <div role="group" aria-label="What to show" className="flex gap-1">
                <button type="button" className={tab(shown === "render")} aria-pressed={shown === "render"} onClick={() => changeView("render")}>
                  {renderLabel}
                </button>
                <button type="button" className={tab(shown === "drawing")} aria-pressed={shown === "drawing"} onClick={() => changeView("drawing")}>
                  {drawingLabel}
                </button>
                <button type="button" className={cn(tab(shown === "both"), "max-[809px]:hidden")} aria-pressed={shown === "both"} onClick={() => changeView("both")}>
                  Side by side
                </button>
              </div>
            ) : null}
            <button type="button" className={btn} onClick={() => setZoom((z) => Math.max(z - 1, 0))} disabled={zoom === 0} aria-label="Zoom out">
              <ZoomOut className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className={btn} onClick={() => setZoom((z) => Math.min(z + 1, ZOOMS.length - 1))} disabled={zoom === ZOOMS.length - 1} aria-label="Zoom in">
              <ZoomIn className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className={btn} onClick={onClose} aria-label="Close">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 gap-2 px-2 pb-2 min-[810px]:px-6 min-[810px]:pb-6">
          {panes.map((p) => {
            const img = p === "render" ? item.render! : item.drawing
            return (
              <div
                key={p}
                className={cn(
                  "relative min-h-0 flex-1 overflow-auto rounded-sk-large",
                  p === "drawing" ? "bg-white" : "bg-black/30",
                  scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
                )}
                onPointerDown={(e) => {
                  if (scale === 1 || e.pointerType === "touch") return
                  const el = e.currentTarget
                  drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, el }
                }}
                onPointerMove={(e) => {
                  const d = drag.current
                  if (!d) return
                  d.el.scrollLeft = d.left - (e.clientX - d.x)
                  d.el.scrollTop = d.top - (e.clientY - d.y)
                }}
                onPointerUp={() => (drag.current = null)}
                onPointerLeave={() => (drag.current = null)}
              >
                {shown === "both" ? (
                  <span className="sk-label absolute top-3 left-3 z-10 rounded-sk-pill bg-sk-ink/75 px-3 py-2 text-white">
                    {p === "render" ? renderLabel : drawingLabel}
                  </span>
                ) : null}
                <div className="flex h-full w-full items-center justify-center" style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }}>
                  {/* A plain img: the full-resolution file, loaded only when the viewer opens. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fullSrc(img.src)}
                    alt={img.alt}
                    draggable={false}
                    onClick={() => scale === 1 && setZoom(2)}
                    className={cn("max-h-full max-w-full select-none object-contain", p === "drawing" && "p-2")}
                  />
                </div>
              </div>
            )
          })}
          {items.length > 1 ? (
            <>
              <button type="button" className={cn(arrow, "left-4 min-[810px]:left-8")} onClick={() => step(-1)} aria-label="Previous example">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button type="button" className={cn(arrow, "right-4 min-[810px]:right-8")} onClick={() => step(1)} aria-label="Next example">
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </dialog>
  )
}

export function RendersGallery({ showPending = false }: { showPending?: boolean }) {
  const items = g.items.filter((i) => i.render || showPending)
  const types = g.types.filter((t) => items.some((i) => i.type === t.id))
  const [type, setType] = useState<RenderGalleryType | "all">("all")
  const [open, setOpen] = useState<{ index: number; view: View } | null>(null)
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
          {shown.map((item, i) => (
            <li key={item.id}>
              <Card item={item} onOpen={(view) => setOpen({ index: i, view })} />
            </li>
          ))}
        </ul>
        <p className="sk-small text-sk-muted">{g.note} Tap any example to see it full size.</p>
      </Reveal>
      {open ? (
        <Viewer
          items={shown}
          index={Math.min(open.index, shown.length - 1)}
          view={open.view}
          onIndex={(index) => setOpen((o) => (o ? { ...o, index } : o))}
          onView={(view) => setOpen((o) => (o ? { ...o, view } : o))}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </section>
  )
}
