"use client"

/**
 * The 3D home viewer: pick a home, grow it out of its drawing, change its finishes and choices, take
 * it apart, walk inside, view it full screen and share the version you made. Homes and finishes come from
 * src/content/v4/homes-3d.ts; the 3D itself is in scene.ts and loads when the visitor opens it.
 *
 * `fill` makes it take the whole window, for the page a client shares or embeds. `only` leaves out
 * the home picker and shows that one home.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react"
import Image from "next/image"
import { useLenis } from "lenis/react"
import { ArrowDown, ArrowUp, Check, ChevronDown, Eye, Footprints, Undo2, Link2, ListChecks, Maximize2, Minimize2, Minus, PanelRight, Plus, RotateCcw, RotateCw } from "lucide-react"

import {
  choiceOf,
  currentLook,
  decodeSelection,
  defaultSelection,
  describeSelection,
  encodeSelection,
  finishOf,
  homeDesigns,
  homes3dBase,
  inScene,
  lookSelection,
  sceneOf,
  type Finish,
  type HomeId,
  type SceneId,
  type Selection,
} from "@/content/v4/homes-3d"
import { studioCopy as c } from "@/content/v4/interactive-3d"
import { cn } from "@/lib/utils"

import { Button } from "../../button"
import { FilterPills } from "../../filter-pills"
import type { HomeScene, Picked } from "./scene"
import { canDraw3d } from "./support"

/** "flat" is a browser that can't draw 3D: it gets a picture, and the choices still work. */
type Status = "drawing" | "loading" | "ready" | "error" | "flat"
type Tab = "finishes" | "plan" | "apart" | "summary"

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

const homeById = (id: string) => homeDesigns.find((h) => h.id === id) ?? homeDesigns[0]

/** Shows the finish's own surface where it has one, tinted the way the model tints it. */
function swatchStyle(finish: Finish): React.CSSProperties {
  if (!finish.map) return { backgroundColor: finish.swatch }
  return {
    backgroundColor: finish.color ?? "#ffffff",
    backgroundImage: `url(${homes3dBase}/${finish.map}.webp)`,
    backgroundSize: "150%",
    backgroundBlendMode: "multiply",
  }
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex size-11 items-center justify-center rounded-full bg-white/95 text-sk-ink shadow-[0_6px_20px_rgb(0_0_0/0.14)] transition-colors duration-[var(--sk-duration-fast)] hover:bg-sk-ink hover:text-white"
    >
      {children}
    </button>
  )
}

function UpgradeTag() {
  return <span className="sk-small rounded-md bg-sk-note px-1.5 py-0.5 text-[12px] leading-[1.35] text-sk-ink">{c.upgrade}</span>
}

/** One choice in a list, as a real radio button. */
function ChoiceRow({
  name,
  checked,
  onChange,
  swatch,
  label,
  note,
  upgrade,
}: {
  name: string
  checked: boolean
  onChange: () => void
  swatch?: React.CSSProperties
  label: string
  note?: string
  upgrade: boolean
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-sk-pill px-2 py-1.5 transition-colors hover:bg-sk-surface-2 has-checked:bg-sk-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-sk-accent">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {swatch ? (
        <span aria-hidden="true" className="size-9 shrink-0 rounded-md ring-1 ring-black/10 ring-inset" style={swatch} />
      ) : null}
      <span className="flex min-w-0 flex-col">
        <span className="sk-body">{label}</span>
        {note ? <span className="sk-small text-sk-muted">{note}</span> : null}
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-2">
        {upgrade ? <UpgradeTag /> : null}
        <Check aria-hidden="true" className={cn("size-4", !checked && "invisible")} />
      </span>
    </label>
  )
}

const everyHome = () => Object.fromEntries(homeDesigns.map((h) => [h.id, defaultSelection(h)])) as Record<HomeId, Selection>

export function HomeStudio({ fill = false, only: onlyHome, startWith = "home" }: { fill?: boolean; only?: HomeId; startWith?: HomeId }) {
  const id = useId()
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HomeScene | null>(null)
  const lenis = useLenis()

  const [homeId, setHomeId] = useState<HomeId>(onlyHome ?? startWith)
  const [sceneId, setSceneId] = useState<SceneId>("outside")
  const [selections, setSelections] = useState<Record<HomeId, Selection>>(everyHome)
  /** The latest choices, for the scene to start from when it has finished loading. */
  const latest = useRef(selections)
  const [status, setStatus] = useState<Status>("drawing")
  /** Counts openings: 0 is never opened, and each new number gets a fresh canvas and scene. */
  const [run, setRun] = useState(0)
  const [build, setBuild] = useState(0)
  const [view, setView] = useState("")
  const [tab, setTab] = useState<Tab>("finishes")
  const [openPart, setOpenPart] = useState<string | null>(null)
  const [only, setOnly] = useState<string | null>(null)
  const [apart, setApart] = useState(0)
  const [full, setFull] = useState(false)
  const [showPanel, setShowPanel] = useState(true)
  const [said, setSaid] = useState("")
  const [copied, setCopied] = useState<"link" | "list" | null>(null)
  /** Shown when the browser won't let us copy, so the visitor can. */
  const [manualCopy, setManualCopy] = useState("")

  const home = homeById(homeId)
  const place = sceneOf(home, sceneId)
  const inside = place.id === "inside"
  const parts = inScene(home.parts, place.id)
  const options = inScene(home.options, place.id)
  const selection = selections[homeId]
  const ready = status === "ready"
  const flat = status === "flat"
  const choosing = ready || flat
  const wide = full || fill

  /** Scrolls a material to the top of the panel, so its finishes are in view as it opens. */
  const bringUp = useCallback((partId: string) => {
    requestAnimationFrame(() => {
      const panel = panelRef.current
      const row = panel?.querySelector<HTMLElement>(`[data-part="${partId}"]`)
      if (row && panel) panel.scrollTo({ top: row.offsetTop - 12, behavior: "smooth" })
    })
  }, [])

  // ─── Opening a home ───────────────────────────────────────
  const start = useCallback((next: HomeId, scene: SceneId = "outside") => {
    const drawable = canDraw3d()
    setHomeId(next)
    setSceneId(drawable ? scene : "outside")
    setStatus(drawable ? "loading" : "flat")
    setBuild(0)
    setApart(0)
    setOnly(null)
    setOpenPart(null)
    setView("")
    if (!drawable) return setTab((t) => (t === "apart" ? "finishes" : t))
    setRun((n) => n + 1)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!run || !canvas) return
    let live = true
    let scene: HomeScene | null = null
    const design = homeById(homeId)
    const entry = sceneOf(design, sceneId)
    const fail = () => {
      if (!live) return
      scene?.dispose()
      scene = null
      sceneRef.current = null
      setStatus("error")
      setBuild(0)
    }
    const picked = ({ kind, id: what }: Picked) => {
      setShowPanel(true)
      if (kind === "option") return setTab("plan")
      setTab("finishes")
      setOpenPart(what)
      sceneRef.current?.pointOut(what)
      bringUp(what)
    }
    import("./scene")
      .then(({ createHomeScene }) =>
        createHomeScene({
          canvas,
          home: design,
          scene: entry,
          selection: latest.current[homeId],
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onBuild: setBuild,
          onMoved: () => setView(""),
          onPick: picked,
          onLost: fail,
        })
      )
      .then((made) => {
        if (!live) return made.dispose()
        scene = made
        sceneRef.current = made
        // Anything changed while the model was loading.
        void made.setSelection(latest.current[homeId]).catch(() => {})
        setStatus("ready")
        setView(entry.views[0].value)
        if (entry.id === "inside") setBuild(1)
        // "Take apart" has no place inside.
        setTab((t) => (t === "apart" && entry.id === "inside" ? "finishes" : t))
        made.play()
      })
      .catch(fail)
    return () => {
      live = false
      scene?.dispose()
      if (sceneRef.current === scene) sceneRef.current = null
    }
  }, [run, homeId, sceneId, bringUp])

  // A shared link opens the home it was made on, with the choices already in place.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shared = homeDesigns.find((h) => h.id === (onlyHome ?? params.get("home")))
    if (!shared || (!onlyHome && !params.get("home"))) return
    const timer = setTimeout(() => {
      const next = { ...latest.current, [shared.id]: decodeSelection(shared, params.get("look") ?? "") }
      latest.current = next
      setSelections(next)
      start(shared.id, sceneOf(shared, params.get("view")).id)
    })
    return () => clearTimeout(timer)
  }, [start, onlyHome])

  // On a phone the homes sit in a strip that scrolls sideways, so keep the picked one in view.
  useEffect(() => {
    const strip = stripRef.current
    const card = strip?.querySelector('[aria-pressed="true"]')
    if (!strip || !card || strip.scrollWidth <= strip.clientWidth) return
    const frame = strip.getBoundingClientRect()
    const box = card.getBoundingClientRect()
    if (box.left < frame.left || box.right > frame.right) strip.scrollBy({ left: box.left - frame.left - 24, behavior: "smooth" })
  }, [homeId])

  // ─── Choices ──────────────────────────────────────────────
  function choose(next: Selection, message: string) {
    latest.current = { ...latest.current, [homeId]: next }
    setSelections(latest.current)
    setSaid(message)
    setCopied(null)
    setManualCopy("")
    sceneRef.current?.setSelection(next).catch(() => setSaid(c.finishError))
  }

  function togglePart(partId: string) {
    const next = openPart === partId ? null : partId
    setOpenPart(next)
    if (only && only !== next) isolate(null)
    if (!next) return
    sceneRef.current?.pointOut(next)
    bringUp(next)
  }

  function isolate(partId: string | null) {
    setOnly(partId)
    sceneRef.current?.showOnly(partId)
  }

  function pullApart(next: number) {
    if (apart === 0 && next > 0) {
      sceneRef.current?.goTo("apart")
      setView("")
    }
    setApart(next)
    sceneRef.current?.setApart(next)
  }

  const look = currentLook(home, selection)
  const choices = describeSelection(home, selection)
  const changed = encodeSelection(home, selection) !== ""
  const upgrades = choices.filter((x) => x.tier === "upgrade").length

  // ─── Sharing ──────────────────────────────────────────────
  function shareLink() {
    const url = new URL(window.location.href)
    url.search = ""
    if (!onlyHome) url.searchParams.set("home", home.id)
    if (place.id !== "outside") url.searchParams.set("view", place.id)
    const code = encodeSelection(home, selection)
    if (code) url.searchParams.set("look", code)
    url.hash = fill ? "" : "interactive"
    return url.toString()
  }

  async function copy(what: "link" | "list") {
    const text =
      what === "link"
        ? shareLink()
        : [home.label, ...choices.map((x) => `${x.part}: ${x.choice}${x.tier === "upgrade" ? ` (${c.upgrade.toLowerCase()})` : ""}`), shareLink()].join("\n")
    try {
      await navigator.clipboard.writeText(text)
      setCopied(what)
      setManualCopy("")
      setSaid(what === "link" ? c.linkCopied : c.listCopied)
    } catch {
      setManualCopy(text)
    }
  }

  // ─── Full screen ──────────────────────────────────────────
  // The browser's own full screen where it has one (iPhones don't), and a panel over the whole
  // page underneath it either way.
  const leaveFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    setFull(false)
  }, [])

  function enterFull() {
    setFull(true)
    setShowPanel(true)
    void frameRef.current?.requestFullscreen?.().catch(() => {})
  }

  useEffect(() => {
    if (!full) return
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = "hidden"
    lenis?.stop()
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return leaveFull()
      if (e.key !== "Tab" || !frameRef.current) return
      const items = [...frameRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      const inside = frameRef.current.contains(document.activeElement)
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("fullscreenchange", onChange)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("fullscreenchange", onChange)
      document.removeEventListener("keydown", onKey)
      root.style.overflow = before
      lenis?.start()
    }
  }, [full, lenis, leaveFull])

  const panelOpen = showPanel || !wide

  return (
    <div
      ref={frameRef}
      data-full-screen={wide}
      {...(full ? { role: "dialog", "aria-modal": true, "aria-label": c.fullScreenTitle } : {})}
      className={cn("bg-sk-surface text-sk-ink", wide ? "z-[90] flex flex-col p-2" : "rounded-sk-hero p-2", full && "fixed inset-0", fill && !full && "h-dvh")}
    >
      {!wide && !onlyHome ? (
        <div
          ref={stripRef}
          role="group"
          aria-label={c.pickHome}
          data-lenis-prevent-touch
          className="flex snap-x gap-2 overflow-x-auto overscroll-x-contain pb-2 min-[1024px]:grid min-[1024px]:grid-cols-6"
        >
          {homeDesigns.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-pressed={h.id === homeId}
              onClick={() => {
                if (h.id === homeId && status !== "drawing") return
                if (status === "drawing") setHomeId(h.id)
                else start(h.id)
              }}
              className={cn(
                "flex w-[168px] shrink-0 snap-start flex-col gap-2 rounded-sk-large bg-sk-surface-2 p-2 text-left ring-inset transition-shadow min-[1024px]:w-auto",
                h.id === homeId ? "ring-2 ring-sk-ink" : "hover:ring-1 hover:ring-sk-ink"
              )}
            >
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-sk-pill bg-[#f6f6f4]">
                <Image src={h.poster} alt="" fill sizes="(min-width: 1024px) 200px, 168px" className="object-cover" />
              </span>
              <span className="flex flex-col px-1 pb-1">
                <span className="sk-body leading-tight">{h.label}</span>
                <span className="sk-small text-sk-muted">{h.summary}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-2 pt-2 pb-4 min-[810px]:px-4">
        {onlyHome ? (
          <p className="sk-h5">{home.label}</p>
        ) : wide ? (
          <label className="sk-small flex items-center gap-2">
            <span className="max-[809px]:sr-only">{c.pickHome}</span>
            <select
              value={homeId}
              onChange={(e) => start(e.target.value as HomeId)}
              className="sk-body min-h-11 rounded-sk-pill bg-sk-surface-2 px-3 pr-8"
            >
              {homeDesigns.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {home.scenes.length > 1 && !flat ? (
          <FilterPills
            label={c.pickScene}
            options={home.scenes.map((x) => ({ value: x.id, label: x.label }))}
            value={place.id}
            onChange={(v) => {
              if (v !== place.id || !ready) start(homeId, v as SceneId)
            }}
          />
        ) : null}
        {!wide ? <p className="sk-body text-sk-muted max-[809px]:hidden">{home.madeFrom}</p> : null}
        {wide ? (
          <div className="ml-auto flex gap-2">
            {choosing ? (
              <button
                type="button"
                aria-pressed={showPanel}
                onClick={() => setShowPanel((s) => !s)}
                className="sk-small flex min-h-11 items-center gap-2 rounded-sk-pill bg-sk-surface-2 px-4 transition-colors hover:bg-sk-line"
              >
                <PanelRight className="size-4" aria-hidden="true" />
                <span className="max-[479px]:sr-only">{showPanel ? c.hidePanel : c.showPanel}</span>
              </button>
            ) : null}
            {full ? (
              <button
                type="button"
                onClick={leaveFull}
                className="sk-small flex min-h-11 items-center gap-2 rounded-sk-pill bg-sk-ink px-4 text-white transition-colors hover:bg-sk-dark-2"
              >
                <Minimize2 className="size-4" aria-hidden="true" />
                <span className="max-[479px]:sr-only">{c.exitFull}</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className={cn("grid gap-2 min-[1024px]:grid-cols-[minmax(0,1fr)_372px]", wide && "min-h-0 flex-1 max-[1023px]:grid-rows-[minmax(0,46fr)_minmax(0,54fr)]", wide && !panelOpen && "max-[1023px]:grid-rows-1 min-[1024px]:grid-cols-1")}>
        {/* ─── The model ─── */}
        <div
          className={cn(
            "relative isolate overflow-hidden rounded-sk-large bg-[#f6f6f4]",
            wide ? "min-h-0" : "aspect-square min-[810px]:aspect-video min-[1024px]:aspect-auto min-[1024px]:h-[680px]"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={home.drawing.src}
            alt={choosing ? "" : home.drawing.alt}
            loading="lazy"
            className={cn("absolute inset-0 size-full object-contain", (choosing || inside) && "invisible")}
          />
          {flat ? <Image src={home.poster} alt={`${home.label}, original look`} fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover" /> : null}
          <canvas
            key={`${homeId}-${place.id}-${run}`}
            ref={canvasRef}
            role="img"
            aria-label={place.modelAlt}
            aria-hidden={!ready}
            className={cn(
              "absolute inset-0 size-full cursor-grab select-none active:cursor-grabbing",
              wide ? "touch-none" : "touch-pan-y",
              !ready && "invisible"
            )}
          />
          {ready ? (
            <>
              <p className="sk-small pointer-events-none absolute top-3 left-3 rounded-sk-pill bg-white/90 px-3 py-2 min-[810px]:top-4 min-[810px]:left-4">
                {inside ? c.walkHint : c.tapHint}
              </p>
              <div className="absolute right-3 bottom-3 flex gap-2 min-[810px]:right-4 min-[810px]:bottom-4">
                <IconButton label={c.turnLeft} onClick={() => sceneRef.current?.turn(-30)}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton label={c.turnRight} onClick={() => sceneRef.current?.turn(30)}>
                  <RotateCw className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton label={inside ? c.forward : c.closer} onClick={() => sceneRef.current?.zoomBy(0.8)}>
                  {inside ? <ArrowUp className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
                </IconButton>
                <IconButton label={inside ? c.backward : c.back} onClick={() => sceneRef.current?.zoomBy(1.25)}>
                  {inside ? <ArrowDown className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
                </IconButton>
                <IconButton label={full ? c.exitFull : c.enterFull} onClick={full ? leaveFull : enterFull}>
                  {full ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
                </IconButton>
              </div>
            </>
          ) : flat ? (
            <p role="status" className="sk-small absolute inset-x-3 bottom-3 rounded-sk-pill bg-white/95 px-3 py-2 min-[810px]:right-auto min-[810px]:bottom-4 min-[810px]:left-4 min-[810px]:max-w-[420px]">
              {c.flat}
            </p>
          ) : (
            <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-3 min-[810px]:bottom-6">
              {status === "error" ? (
                <p role="alert" className="sk-body rounded-sk-pill bg-white px-3 py-2 text-center">
                  {c.error}
                </p>
              ) : null}
              <Button
                label={status === "loading" ? c.loading : status === "error" ? c.retry : c.open}
                onClick={() => status !== "loading" && start(homeId, place.id)}
                aria-busy={status === "loading"}
              />
            </div>
          )}
        </div>

        {/* ─── The choices ─── */}
        {panelOpen ? (
          <div className={cn("flex min-h-0 flex-col rounded-sk-large bg-sk-surface-2", !wide && "min-[1024px]:h-[680px]")}>
            {choosing ? (
              <>
                <div role="group" aria-label={c.panelLabel} className="flex gap-1 p-2">
                  {c.tabs.filter((t) => !((inside || flat) && t.id === "apart")).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={tab === t.id}
                      onClick={() => {
                        setTab(t.id)
                        if (only && t.id !== "apart" && t.id !== "finishes") isolate(null)
                      }}
                      className={cn(
                        "sk-small min-h-11 flex-1 rounded-sk-pill px-1.5 transition-colors",
                        tab === t.id ? "bg-sk-ink text-white" : "hover:bg-sk-line"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div
                  ref={panelRef}
                  data-lenis-prevent
                  className={cn("relative flex flex-col gap-5 overflow-y-auto overscroll-contain px-3 pt-2 pb-5", wide ? "min-h-0 flex-1" : "max-h-[460px] min-[1024px]:max-h-none min-[1024px]:min-h-0 min-[1024px]:flex-1")}
                >
                  {tab === "finishes" ? (
                    <>
                      <div>
                        <h3 className="sk-small px-2 text-sk-muted">{c.looks}</h3>
                        <div role="group" aria-label={c.looks} className="mt-2 grid grid-cols-2 gap-2">
                          {home.looks.map((l) => {
                            const all = lookSelection(home, l, selection.options)
                            return (
                              <button
                                key={l.id}
                                type="button"
                                aria-pressed={look === l.id}
                                onClick={() => choose(all, `${c.lookSet} ${l.label}`)}
                                className={cn(
                                  "flex flex-col gap-2 rounded-sk-pill bg-sk-surface p-2 text-left ring-1 ring-inset transition-shadow",
                                  look === l.id ? "ring-2 ring-sk-ink" : "ring-sk-line hover:ring-sk-ink"
                                )}
                              >
                                <span aria-hidden="true" className="flex h-7 w-full overflow-hidden rounded-[5px]">
                                  {parts.slice(0, 5).map((p) => (
                                    <span key={p.id} className="flex-1" style={swatchStyle(finishOf(p, all))} />
                                  ))}
                                </span>
                                <span className="sk-small px-0.5">{l.label}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      <ul className="flex flex-col gap-1.5">
                        {parts.map((part) => {
                          const chosen = finishOf(part, selection)
                          const isOpen = openPart === part.id
                          return (
                            <li key={part.id} data-part={part.id} className="rounded-sk-button bg-sk-surface">
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={`${id}-${part.id}`}
                                onClick={() => togglePart(part.id)}
                                className="flex min-h-14 w-full items-center gap-3 rounded-sk-button px-3 py-2 text-left"
                              >
                                <span aria-hidden="true" className="size-9 shrink-0 rounded-md ring-1 ring-black/10 ring-inset" style={swatchStyle(chosen)} />
                                <span className="flex min-w-0 flex-col">
                                  <span className="sk-body">{part.label}</span>
                                  <span className="sk-small truncate text-sk-muted">{chosen.label}</span>
                                </span>
                                <ChevronDown aria-hidden="true" className={cn("ml-auto size-4 shrink-0 transition-transform", isOpen && "rotate-180")} />
                              </button>
                              {isOpen ? (
                                <div id={`${id}-${part.id}`} className="px-1.5 pb-2">
                                  <fieldset>
                                    <legend className="sr-only">{part.label}</legend>
                                    {part.finishes.map((f) => (
                                      <ChoiceRow
                                        key={f.id}
                                        name={`${id}-${homeId}-${part.id}`}
                                        checked={f.id === chosen.id}
                                        onChange={() =>
                                          choose({ ...selection, finishes: { ...selection.finishes, [part.id]: f.id } }, `${part.label}: ${f.label}`)
                                        }
                                        swatch={swatchStyle(f)}
                                        label={f.label}
                                        upgrade={f.tier === "upgrade"}
                                      />
                                    ))}
                                  </fieldset>
                                  {flat ? null : (
                                    <button
                                      type="button"
                                      aria-pressed={only === part.id}
                                      onClick={() => isolate(only === part.id ? null : part.id)}
                                      className="sk-small mt-1 flex min-h-11 items-center gap-2 rounded-sk-pill px-2 underline underline-offset-4 hover:bg-sk-surface-2"
                                    >
                                      <Eye className="size-4" aria-hidden="true" />
                                      {only === part.id ? c.showAll : c.showOnly}
                                    </button>
                                  )}
                                </div>
                              ) : null}
                            </li>
                          )
                        })}
                      </ul>
                    </>
                  ) : null}

                  {tab === "plan"
                    ? options.map((option) => {
                        const chosen = choiceOf(option, selection)
                        return (
                          <fieldset key={option.id} className="rounded-sk-button bg-sk-surface p-1.5">
                            <legend className="sr-only">{option.label}</legend>
                            <p aria-hidden="true" className="sk-h6 px-2 pt-2 pb-1">
                              {option.label}
                            </p>
                            {option.choices.map((x) => (
                              <ChoiceRow
                                key={x.id}
                                name={`${id}-${homeId}-${option.id}`}
                                checked={x.id === chosen.id}
                                onChange={() =>
                                  choose({ ...selection, options: { ...selection.options, [option.id]: x.id } }, `${option.label}: ${x.label}`)
                                }
                                label={x.label}
                                note={x.note}
                                upgrade={x.tier === "upgrade"}
                              />
                            ))}
                          </fieldset>
                        )
                      })
                    : null}

                  {tab === "apart" ? (
                    <>
                      <div className="rounded-sk-button bg-sk-surface p-4">
                        <label htmlFor={`${id}-apart`} className="sk-h6">
                          {c.apart.title}
                        </label>
                        <input
                          id={`${id}-apart`}
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(apart * 100)}
                          aria-valuetext={c.apart.value(Math.round(apart * 100))}
                          onChange={(e) => pullApart(Number(e.target.value) / 100)}
                          className="mt-2 h-11 w-full cursor-pointer accent-sk-ink"
                        />
                        <div aria-hidden="true" className="sk-small flex justify-between text-sk-muted">
                          <span>{c.apart.from}</span>
                          <span>{c.apart.to}</span>
                        </div>
                      </div>
                      <div>
                        <h3 className="sk-small px-2 text-sk-muted">{c.apart.pick}</h3>
                        <ul className="mt-2 flex flex-col gap-1.5">
                          {parts.map((part) => {
                            const chosen = finishOf(part, selection)
                            const active = only === part.id
                            return (
                              <li key={part.id}>
                                <button
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => isolate(active ? null : part.id)}
                                  className={cn(
                                    "flex min-h-14 w-full items-center gap-3 rounded-sk-button bg-sk-surface px-3 py-2 text-left ring-inset",
                                    active && "ring-2 ring-sk-ink"
                                  )}
                                >
                                  <span aria-hidden="true" className="size-9 shrink-0 rounded-md ring-1 ring-black/10 ring-inset" style={swatchStyle(chosen)} />
                                  <span className="flex min-w-0 flex-col">
                                    <span className="sk-body">{part.label}</span>
                                    <span className="sk-small truncate text-sk-muted">{chosen.label}</span>
                                  </span>
                                  {part.area ? <span className="sk-small ml-auto shrink-0 tabular-nums">{part.area} m²</span> : null}
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                        <p className="sk-small mt-3 px-2 text-sk-muted">{c.apart.note}</p>
                      </div>
                    </>
                  ) : null}

                  {tab === "summary" ? (
                    <div className="flex flex-col gap-4">
                      <div className="rounded-sk-button bg-sk-surface p-4">
                        <p className="sk-h6">{c.summary.count(upgrades)}</p>
                        <dl className="mt-2">
                          {choices.map((x) => (
                            <div key={x.id} className="flex items-center gap-3 border-b border-sk-line py-2.5 last:border-b-0">
                              <dt className="sk-small w-[116px] shrink-0 text-sk-muted">{x.part}</dt>
                              <dd className="sk-small flex flex-1 items-center justify-between gap-2">
                                {x.choice}
                                {x.tier === "upgrade" ? <UpgradeTag /> : null}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => copy("link")}
                          className="sk-small flex min-h-12 items-center justify-center gap-2 rounded-sk-button bg-sk-ink px-3 text-white transition-colors hover:bg-sk-dark-2"
                        >
                          <Link2 className="size-4" aria-hidden="true" />
                          {copied === "link" ? c.linkCopied : c.copyLink}
                        </button>
                        <button
                          type="button"
                          onClick={() => copy("list")}
                          className="sk-small flex min-h-12 items-center justify-center gap-2 rounded-sk-button bg-sk-surface px-3 ring-1 ring-sk-line transition-shadow ring-inset hover:ring-sk-ink"
                        >
                          <ListChecks className="size-4" aria-hidden="true" />
                          {copied === "list" ? c.listCopied : c.copyList}
                        </button>
                      </div>
                      {changed ? (
                        <button
                          type="button"
                          onClick={() => choose(defaultSelection(home), c.startOver)}
                          className="sk-small flex min-h-11 w-fit items-center gap-2 rounded-sk-pill px-2 underline underline-offset-4 hover:bg-sk-surface"
                        >
                          <Undo2 className="size-4" aria-hidden="true" />
                          {c.startOver}
                        </button>
                      ) : null}
                      {manualCopy ? (
                        <label className="sk-small flex flex-col gap-2 px-1">
                          {c.manualCopy}
                          <textarea
                            readOnly
                            rows={4}
                            value={manualCopy}
                            onFocus={(e) => e.currentTarget.select()}
                            className="w-full rounded-sk-pill bg-sk-surface p-3 ring-1 ring-sk-line ring-inset"
                          />
                        </label>
                      ) : null}
                      <p className="sk-small px-1 text-sk-muted">{c.summary.note}</p>
                      {wide ? <p className="sk-small px-1 text-sk-muted">{home.note}</p> : null}
                    </div>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="flex flex-col justify-between gap-8 p-5 min-[1024px]:h-full min-[810px]:p-6">
                <div>
                  <h3 className="sk-h5">{c.intro.title}</h3>
                  <ul className="mt-4 flex flex-col gap-3">
                    {[...c.intro.points, ...(!onlyHome || home.scenes.some((x) => x.id === "inside") ? [c.intro.walk] : [])].map((p) => (
                      <li key={p} className="sk-body flex gap-3">
                        <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="sk-body text-sk-muted">{home.facts.join(". ")}.</p>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "flex flex-col gap-3 px-3 pt-4 pb-3 min-[1024px]:flex-row min-[1024px]:items-center min-[1024px]:justify-between",
          (!ready || (wide && !fill)) && "max-[1023px]:hidden",
          !ready && "hidden"
        )}
      >
        {inside ? (
          <p className="sk-small flex min-h-11 items-center gap-2 text-sk-muted">
            <Footprints className="size-4" aria-hidden="true" />
            {c.walkNote}
          </p>
        ) : (
        <div className="flex min-h-11 items-center gap-3 min-[1024px]:w-[340px]">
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
        )}
        <FilterPills
          label={c.pickView}
          options={place.views}
          value={view}
          onChange={(v) => {
            setView(v)
            sceneRef.current?.goTo(v)
          }}
        />
      </div>
      {!wide ? <p className="sk-body max-w-[820px] px-3 pt-3 pb-3 text-sk-muted min-[810px]:px-4">{home.note}</p> : null}
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  )
}
