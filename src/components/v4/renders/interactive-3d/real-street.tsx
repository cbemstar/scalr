"use client"

/**
 * "On a real street": puts a sample home, to scale, into a picture of a real place. Two ways in: the
 * visitor's own photo, which never leaves their device, or Google Street View at an address (needs
 * a Google Maps key; see google-street.ts). Until there's a key, previews say so and the live site
 * shows only the photo.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react"
import { Download, ImagePlus, MapPin } from "lucide-react"

import { defaultSelection, homeDesigns, lookSelection, type HomeId } from "@/content/v4/homes-3d"
import { realStreet as c } from "@/content/v4/interactive-3d"
import { cn } from "@/lib/utils"
import { isReview } from "@/lib/v4/flags"

import { Button } from "../../button"
import { FilterPills } from "../../filter-pills"
import { SectionIntro } from "../../section-intro"
import { CAR_HEIGHT, fovAt, googleKey, openStreet, type Street } from "./google-street"
import type { Lens, Overlay, Place } from "./overlay"
import { canDraw3d } from "./support"

type Mode = "photo" | "street"
type Picture = { src: string; width: number; height: number; own: boolean }

/**
 * The sample picture's camera, worked out from the picture itself: the horizon gives the tilt, the
 * 1.8 m fence the height, and the front boundary the way the section faces.
 */
const SAMPLE: { picture: Picture; place: Place; lens: Lens } = {
  picture: { src: "/v4/render-examples/interactive/sample-section.webp", width: 1030, height: 874, own: false },
  place: { ahead: 35, across: -4, turn: -31 },
  lens: { height: 18.5, pitch: -22.7, fov: 50, heading: 0, towards: 0 },
}
/** A phone held up on the footpath across the road. */
const FROM_FOOTPATH = { place: { ahead: 18, across: 0, turn: 0 }, lens: { height: 1.6, pitch: 0, fov: 50, heading: 0, towards: 0 } }

const homeById = (id: string) => homeDesigns.find((h) => h.id === id) ?? homeDesigns[0]

function Slider({ label, value, min, max, step = 0.5, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  const id = useId()
  const shown = `${Math.round(value * 10) / 10}${unit}`
  return (
    <div>
      <div className="sk-small flex justify-between gap-3">
        <label htmlFor={id}>{label}</label>
        <span className="text-sk-muted tabular-nums">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-9 w-full cursor-pointer accent-sk-ink"
      />
    </div>
  )
}

export function RealStreet() {
  const id = useId()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const streetFrame = useRef<HTMLDivElement>(null)
  const overlay = useRef<Overlay | null>(null)
  const street = useRef<Street | null>(null)
  const grab = useRef<{ ahead: number; across: number } | null>(null)

  const [mode, setMode] = useState<Mode>("photo")
  const [homeId, setHomeId] = useState<HomeId>("townhouses")
  const [lookId, setLookId] = useState("cedar")
  const [picture, setPicture] = useState<Picture>(SAMPLE.picture)
  const [place, setPlace] = useState<Place>(SAMPLE.place)
  const [lens, setLens] = useState<Lens>(SAMPLE.lens)
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error" | "flat">("idle")
  const [address, setAddress] = useState("")
  const [message, setMessage] = useState("")
  const [streetOpen, setStreetOpen] = useState(false)

  const home = homeById(homeId)
  const look = home.looks.find((l) => l.id === lookId) ?? home.looks[0]
  const selection = lookSelection(home, look, defaultSelection(home).options)
  const latest = useRef({ place, lens, selection })
  useEffect(() => {
    latest.current = { place, lens, selection }
  })

  // ─── The home on its see-through canvas ───────────────────
  const opened = status !== "idle"
  useEffect(() => {
    const canvas = canvasRef.current
    if (!opened || !canvas) return
    let live = true
    let made: Overlay | null = null
    import("./overlay")
      .then(({ createOverlay }) => createOverlay(canvas, homeById(homeId), latest.current.selection))
      .then((o) => {
        if (!live) return o.dispose()
        made = o
        overlay.current = o
        o.setPlace(latest.current.place)
        o.setLens(latest.current.lens)
        void o.setSelection(latest.current.selection).catch(() => {})
        setStatus("ready")
      })
      .catch(() => live && setStatus(canDraw3d() ? "error" : "flat"))
    return () => {
      live = false
      made?.dispose()
      if (overlay.current === made) overlay.current = null
    }
  }, [opened, homeId])

  useEffect(() => overlay.current?.setPlace(place), [place])
  useEffect(() => overlay.current?.setLens(lens), [lens])
  useEffect(() => {
    void overlay.current?.setSelection(latest.current.selection).catch(() => {})
  }, [lookId, homeId])

  // ─── The visitor's photo ──────────────────────────────────
  useEffect(() => {
    if (!picture.own) return
    return () => URL.revokeObjectURL(picture.src)
  }, [picture])

  function choosePhoto(file: File | undefined) {
    if (!file) return
    const src = URL.createObjectURL(file)
    const image = new window.Image()
    image.onload = () => {
      setMessage("")
      setPicture({ src, width: image.naturalWidth, height: image.naturalHeight, own: true })
      setPlace(FROM_FOOTPATH.place)
      setLens(FROM_FOOTPATH.lens)
      if (status === "idle") setStatus("loading")
    }
    image.onerror = () => {
      URL.revokeObjectURL(src)
      setMessage(c.photo.unreadable)
    }
    image.src = src
  }

  async function savePicture() {
    if (!overlay.current || !imageRef.current) return
    try {
      const url = URL.createObjectURL(await overlay.current.save(imageRef.current))
      const link = document.createElement("a")
      link.href = url
      link.download = c.photo.fileName
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    } catch {
      setMessage(c.photo.saveError)
    }
  }

  // ─── Street View ──────────────────────────────────────────
  const closeStreet = useCallback(() => {
    street.current?.close()
    street.current = null
    setStreetOpen(false)
  }, [])
  useEffect(() => closeStreet, [closeStreet])

  async function findStreet(e: React.FormEvent) {
    e.preventDefault()
    const frame = streetFrame.current
    if (!frame || !address.trim()) return
    closeStreet()
    setMessage(c.street.finding)
    try {
      const found = await openStreet(frame, address.trim())
      if (!found) return setMessage(c.street.none)
      street.current = found
      const follow = () => {
        const { heading, pitch, zoom } = found.look()
        const shape = frame.clientWidth / Math.max(1, frame.clientHeight)
        setLens({ height: CAR_HEIGHT, heading, pitch, fov: fovAt(zoom, shape), towards: found.bearing })
      }
      found.onLook(follow)
      follow()
      // A geocoded address is the middle of the property; the front of the home is nearer the road.
      setPlace({ ahead: Math.min(60, Math.max(12, found.metres - 3)), across: 0, turn: 0 })
      setStreetOpen(true)
      setMessage("")
      if (status === "idle") setStatus("loading")
    } catch {
      setMessage(c.street.error)
    }
  }

  function switchTo(next: Mode) {
    if (next === mode) return
    setMode(next)
    setMessage("")
    closeStreet()
    if (next === "photo") {
      setPicture(SAMPLE.picture)
      setPlace(SAMPLE.place)
      setLens(SAMPLE.lens)
    }
  }

  // ─── Drag the home along the ground ───────────────────────
  // An up or down swipe still scrolls the page; the distance slider covers that direction.
  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const at = overlay.current?.groundAt(e.clientX, e.clientY)
    if (!at) return
    e.currentTarget.setPointerCapture(e.pointerId)
    grab.current = { ahead: at.ahead - place.ahead, across: at.across - place.across }
  }
  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!grab.current) return
    const at = overlay.current?.groundAt(e.clientX, e.clientY)
    if (!at) return
    const hold = grab.current
    setPlace((p) => ({ ...p, ahead: Math.min(90, Math.max(6, at.ahead - hold.ahead)), across: Math.min(40, Math.max(-40, at.across - hold.across)) }))
  }

  const showHome = opened && (mode === "photo" || streetOpen)
  const modes = [
    { value: "photo", label: c.photo.label },
    { value: "street", label: c.street.label },
  ]
  // Without a key there's nothing for a visitor to use, so the live site leaves Street View out.
  const offerStreet = Boolean(googleKey) || isReview

  return (
    <section id="real-street" aria-labelledby="real-street-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="real-street-title" />
      <div className="mt-12 rounded-sk-hero bg-sk-surface p-2 min-[1200px]:mt-16">
        <div className="flex flex-wrap items-center gap-3 px-2 pt-2 pb-4 min-[810px]:px-4">
          {offerStreet ? <FilterPills label={c.pickMode} options={modes} value={mode} onChange={(v) => switchTo(v as Mode)} /> : null}
          {mode === "photo" ? (
            <label className="sk-label ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sk-pill bg-sk-ink px-4 text-white has-focus-visible:outline-2 has-focus-visible:outline-sk-accent max-[809px]:ml-0">
              <ImagePlus className="size-4" aria-hidden="true" />
              {c.photo.choose}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { choosePhoto(e.target.files?.[0]); e.target.value = "" }} />
            </label>
          ) : googleKey ? (
            <form onSubmit={findStreet} className="flex min-w-0 flex-1 gap-2">
              <label htmlFor={`${id}-address`} className="sr-only">
                {c.street.address}
              </label>
              <input
                id={`${id}-address`}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={c.street.placeholder}
                autoComplete="off"
                className="sk-body min-h-11 min-w-0 flex-1 rounded-sk-pill bg-sk-surface-2 px-4"
              />
              <button type="submit" className="sk-label flex min-h-11 items-center gap-2 rounded-sk-pill bg-sk-ink px-4 text-white">
                <MapPin className="size-4" aria-hidden="true" />
                {c.street.find}
              </button>
            </form>
          ) : null}
        </div>

        <div className="grid gap-2 min-[1024px]:grid-cols-[minmax(0,1fr)_340px]">
          <div
            className="relative isolate w-full overflow-hidden rounded-sk-large bg-sk-surface-2"
            style={{ aspectRatio: mode === "photo" ? `${picture.width} / ${picture.height}` : "16 / 10" }}
          >
            {mode === "photo" ? (
              // eslint-disable-next-line @next/next/no-img-element -- a local photo, drawn to a canvas on save
              <img ref={imageRef} src={picture.src} alt={picture.own ? c.photo.ownAlt : c.photo.sampleAlt} loading="lazy" className="absolute inset-0 size-full" />
            ) : (
              <div ref={streetFrame} className="absolute inset-0" />
            )}
            <canvas
              ref={canvasRef}
              key={homeId}
              role="img"
              aria-label={`${home.label}. ${c.dragHint}`}
              aria-hidden={!showHome}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => (grab.current = null)}
              onPointerCancel={() => (grab.current = null)}
              className={cn(
                "absolute inset-0 size-full",
                // Street View keeps its own drag to look around, and its logo stays in view.
                mode === "street" ? "pointer-events-none [clip-path:inset(0_0_28px_0)]" : "cursor-move touch-pan-y",
                (!showHome || status !== "ready") && "invisible"
              )}
            />
            {!showHome || status !== "ready" ? (
              <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-3 min-[810px]:bottom-6">
                {mode === "street" && !googleKey ? (
                  <p className="sk-body max-w-[460px] rounded-sk-pill bg-white px-4 py-3 text-center">{c.street.needsKey}</p>
                ) : mode === "street" && !streetOpen ? (
                  <p className="sk-body rounded-sk-pill bg-white px-4 py-3 text-center">{c.street.start}</p>
                ) : status === "flat" ? (
                  <p role="status" className="sk-body max-w-[460px] rounded-sk-pill bg-white px-4 py-3 text-center">{c.flat}</p>
                ) : (
                  <>
                    {status === "error" ? (
                      <p role="alert" className="sk-body rounded-sk-pill bg-white px-3 py-2 text-center">{c.error}</p>
                    ) : null}
                    <Button
                      label={status === "loading" ? c.loading : status === "error" ? c.retry : c.place}
                      aria-busy={status === "loading"}
                      onClick={() => {
                        if (status === "loading") return
                        setStatus("idle")
                        requestAnimationFrame(() => setStatus("loading"))
                      }}
                    />
                  </>
                )}
              </div>
            ) : mode === "photo" ? (
              <p className="sk-small pointer-events-none absolute top-3 left-3 rounded-sk-pill bg-white/90 px-3 py-2">{c.dragHint}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-5 rounded-sk-large bg-sk-surface-2 p-4 min-[810px]:p-5">
            <div className="grid gap-3 min-[480px]:grid-cols-2 min-[1024px]:grid-cols-1">
              <label className="sk-small flex flex-col gap-1.5">
                {c.home}
                <select value={homeId} onChange={(e) => { setHomeId(e.target.value as HomeId); if (opened) setStatus("loading") }} className="sk-body min-h-11 rounded-sk-pill bg-sk-surface px-3">
                  {homeDesigns.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="sk-small flex flex-col gap-1.5">
                {c.look}
                <select value={look.id} onChange={(e) => setLookId(e.target.value)} className="sk-body min-h-11 rounded-sk-pill bg-sk-surface px-3">
                  {home.looks.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset disabled={status !== "ready"} className="flex flex-col gap-3 disabled:opacity-50">
              <legend className="sk-h6 mb-3">{c.position}</legend>
              <Slider label={c.sliders.ahead} value={place.ahead} min={6} max={90} unit=" m" onChange={(ahead) => setPlace((p) => ({ ...p, ahead }))} />
              <Slider label={c.sliders.across} value={place.across} min={-40} max={40} unit=" m" onChange={(across) => setPlace((p) => ({ ...p, across }))} />
              <Slider label={c.sliders.turn} value={place.turn} min={-180} max={180} step={1} unit="°" onChange={(turn) => setPlace((p) => ({ ...p, turn }))} />
            </fieldset>
            {mode === "photo" ? (
              <fieldset disabled={status !== "ready"} className="flex flex-col gap-3 disabled:opacity-50">
                <legend className="sk-h6 mb-3">{c.camera}</legend>
                <Slider label={c.sliders.height} value={lens.height} min={1} max={60} unit=" m" onChange={(height) => setLens((l) => ({ ...l, height }))} />
                <Slider label={c.sliders.tilt} value={-lens.pitch} min={-15} max={60} unit="°" onChange={(tilt) => setLens((l) => ({ ...l, pitch: -tilt }))} />
                <Slider label={c.sliders.lens} value={lens.fov} min={25} max={80} step={1} unit="°" onChange={(fov) => setLens((l) => ({ ...l, fov }))} />
              </fieldset>
            ) : null}
            {mode === "photo" ? (
              <button
                type="button"
                onClick={savePicture}
                disabled={status !== "ready"}
                className="sk-small flex min-h-12 items-center justify-center gap-2 rounded-sk-button bg-sk-ink px-3 text-white disabled:opacity-50"
              >
                <Download className="size-4" aria-hidden="true" />
                {c.photo.save}
              </button>
            ) : null}
            <p role="status" className="sk-small text-sk-muted empty:hidden">
              {message}
            </p>
          </div>
        </div>
      </div>
      <p className="sk-body mt-6 max-w-[820px] text-sk-muted">{c.note}</p>
    </section>
  )
}
