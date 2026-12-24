"use client"

/**
 * /renders — Interactive 3D: the sample elevation, built as a model buyers can turn around. The
 * drawing shows first; the button loads three.js and the model (nothing is downloaded before
 * that) and the homes grow out of the drawing. Copy is `rendersInteractive` in
 * src/content/v4/renders.ts. The page shows this section on preview deployments only.
 */
import { useEffect, useRef, useState } from "react"
import { Minus, Plus, RotateCcw, RotateCw } from "lucide-react"

import { rendersInteractive as c } from "@/content/v4/renders"
import { cn } from "@/lib/utils"

import { Button } from "../../button"
import { FilterPills } from "../../filter-pills"
import { Reveal } from "../../reveal"
import { SectionIntro } from "../../section-intro"
import type { ViewId } from "./camera"
import type { HomesScene } from "./scene"

type Status = "drawing" | "loading" | "ready" | "error"

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full bg-white/95 text-sk-ink shadow-[0_6px_20px_rgb(0_0_0/0.14)] transition-colors duration-[var(--sk-duration-fast)] hover:bg-sk-ink hover:text-white"
    >
      {children}
    </button>
  )
}

export function RendersInteractive() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<HomesScene | null>(null)
  const mounted = useRef(true)
  const [status, setStatus] = useState<Status>("drawing")
  const [build, setBuild] = useState(0)
  /** A failed or lost canvas can't be drawn on again, so each retry gets a new one. */
  const [attempt, setAttempt] = useState(0)
  const [view, setView] = useState<ViewId | "">("street")
  const ready = status === "ready"

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  function fail() {
    sceneRef.current?.dispose()
    sceneRef.current = null
    setStatus("error")
    setBuild(0)
    setAttempt((n) => n + 1)
  }

  async function open() {
    const canvas = canvasRef.current
    if (!canvas || status === "loading") return
    setStatus("loading")
    try {
      const { createHomesScene } = await import("./scene")
      const scene = await createHomesScene({
        canvas,
        modelSrc: c.model,
        drawingSrc: c.drawing.src,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onBuild: setBuild,
        onMoved: () => setView(""),
        onLost: fail,
      })
      if (!mounted.current) return scene.dispose()
      sceneRef.current = scene
      setStatus("ready")
      setView("street")
      scene.play()
    } catch {
      if (mounted.current) fail()
    }
  }

  return (
    <section id="interactive" aria-labelledby="interactive-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="interactive-title" />
      <Reveal className="mt-12 min-[1200px]:mt-16">
        <div className="rounded-sk-hero bg-sk-surface p-2">
          <div className="relative isolate aspect-square overflow-hidden rounded-sk-large bg-[#f6f6f4] min-[810px]:aspect-video">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.drawing.src}
              alt={ready ? "" : c.drawing.alt}
              loading="lazy"
              className={cn("absolute inset-0 size-full object-contain", ready && "invisible")}
            />
            <canvas
              key={attempt}
              ref={canvasRef}
              role="img"
              aria-label={c.modelAlt}
              aria-hidden={!ready}
              className={cn(
                "absolute inset-0 size-full touch-pan-y cursor-grab select-none active:cursor-grabbing",
                !ready && "invisible"
              )}
            />
            {ready ? (
              <div className="absolute right-3 bottom-3 flex gap-2 min-[810px]:right-4 min-[810px]:bottom-4">
                <IconButton label="Turn left" onClick={() => sceneRef.current?.turn(-30)}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton label="Turn right" onClick={() => sceneRef.current?.turn(30)}>
                  <RotateCw className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton label="Move closer" onClick={() => sceneRef.current?.zoomBy(0.8)}>
                  <Plus className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton label="Move back" onClick={() => sceneRef.current?.zoomBy(1.25)}>
                  <Minus className="size-4" aria-hidden="true" />
                </IconButton>
              </div>
            ) : (
              <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-3 min-[810px]:bottom-6">
                {status === "error" ? (
                  <p role="alert" className="sk-body rounded-sk-pill bg-white px-3 py-2 text-center">
                    {c.error}
                  </p>
                ) : null}
                <Button
                  label={status === "loading" ? c.loading : status === "error" ? c.retry : c.open}
                  onClick={open}
                  aria-busy={status === "loading"}
                />
              </div>
            )}
          </div>

          <div
            className={cn(
              "flex flex-col gap-5 px-4 pt-5 pb-4 min-[1024px]:flex-row min-[1024px]:items-center min-[1024px]:justify-between",
              !ready && "hidden"
            )}
          >
            <div className="flex min-h-11 items-center gap-3 min-[1024px]:w-[380px]">
              <span className="sk-small shrink-0" aria-hidden="true">
                {c.slider.from}
              </span>
              <input
                aria-label={c.slider.label}
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(build * 100)}
                aria-valuetext={c.slider.value(Math.round(build * 100))}
                onChange={(e) => {
                  const next = Number(e.target.value) / 100
                  setBuild(next)
                  sceneRef.current?.setBuild(next)
                }}
                className="h-11 w-full min-w-0 cursor-pointer accent-sk-ink"
              />
              <span className="sk-small shrink-0" aria-hidden="true">
                {c.slider.to}
              </span>
            </div>
            <FilterPills
              label="Choose a view"
              options={c.views}
              value={view}
              onChange={(v) => {
                setView(v as ViewId)
                sceneRef.current?.goTo(v as ViewId)
              }}
            />
          </div>

          <dl className="grid gap-6 px-4 pt-5 pb-4 min-[810px]:grid-cols-3">
            {c.facts.map((f) => (
              <div key={f.title} className="flex flex-col gap-1">
                <dt className="sk-h5">{f.title}</dt>
                <dd className="sk-body text-sk-muted">{f.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
      <p className="sk-body mt-6 max-w-[820px] text-sk-muted">{c.note}</p>
    </section>
  )
}
