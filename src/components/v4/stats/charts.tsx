"use client"

/**
 * Charts for /nz-small-business-statistics, in the site's own chart language (see the Google Ads
 * service visual and "Where the week goes"): monochrome, grey marks with one ink mark for the
 * point of the chart, rounded blocks, DM Mono uppercase labels, white cards. Context answers
 * ("None", "Don't know") are a lighter grey. Every mark has a visible value, a hover/focus
 * tooltip and a "View as table" fallback. Marks grow in when scrolled into view, unless reduced
 * motion is on or JS is off (then they render at full size).
 */
import { useEffect, useId, useRef, useState } from "react"

import type { ChartDatum, ChartSpec, StatSource } from "@/content/v4/nz-stats"
import { cn } from "@/lib/utils"

const INK = "var(--sk-ink)"
const GREY = "var(--sk-stone)" // #cccccc
const SOFT = "#e3e3e3"
const EASE = "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

function useGrowIn<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [shown, setShown] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return
    // Off-screen on load: hide the marks (next frame) and grow them in when scrolled to.
    const raf = requestAnimationFrame(() => setShown(false))
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])
  return { ref, shown }
}

const fmt = (n: number) => n.toLocaleString("en-NZ")
const pct = (d: ChartDatum) => d.display ?? `${d.value}%`

/** Ink for the point of the chart, grey for the rest, soft grey for context answers. */
function tone(d: ChartDatum, isKey: boolean) {
  if (d.tone === "context") return SOFT
  return isKey ? INK : GREY
}

function useHover<K>() {
  const [hover, setHover] = useState<K | null>(null)
  const bind = (k: K) => ({
    onMouseEnter: () => setHover(k),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(k),
    onBlur: () => setHover(null),
  })
  return { hover, bind, dim: (k: K) => (hover === null || hover === k ? 1 : 0.45) }
}

function Tip({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <span
      role="status"
      className="pointer-events-none absolute -top-2 left-1/2 z-10 block w-max max-w-[260px] -translate-x-1/2 -translate-y-full rounded-sk-button bg-sk-ink px-3 py-2 text-left text-sk-paper shadow-lg"
    >
      <span className="sk-label block text-[11px] text-sk-muted-dark">{label}</span>
      <span className="sk-body mt-1 block font-semibold">{value}</span>
      {note ? <span className="sk-small mt-0.5 block text-sk-muted-dark">{note}</span> : null}
    </span>
  )
}

function DataTable({ spec }: { spec: ChartSpec }) {
  const rows: [string, string][] =
    spec.kind === "compare"
      ? spec.data.map((d) => [d.label, `${spec.series[0]}: ${d.a}${spec.unit} · ${spec.series[1]}: ${d.b}${spec.unit}`])
      : spec.kind === "change"
        ? [
            [spec.from.label, spec.from.display],
            [spec.to.label, spec.to.display],
          ]
        : spec.kind === "coins"
          ? [[spec.label, spec.display]]
          : spec.data.filter((d) => !d.hideValue).map((d) => [d.label, spec.kind === "columns" ? (d.display ?? fmt(d.value)) : pct(d)])
  return (
    <details className="group mt-4">
      <summary className="sk-label w-fit cursor-pointer list-none text-sk-muted hover:text-sk-ink [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">+ View as table</span>
        <span className="hidden group-open:inline">− Hide table</span>
      </summary>
      <table className="sk-small mt-3 w-full border-collapse text-left">
        <caption className="sr-only">{spec.title}</caption>
        <tbody>
          {rows.map(([l, v]) => (
            <tr key={l} className="border-b border-sk-line last:border-0">
              <th scope="row" className="py-2 pr-4 font-medium text-sk-ink">
                {l}
              </th>
              <td className="py-2 text-right tabular-nums text-sk-ink">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

/** Ranked rows: label, bar, value on one line (stacked on phones). */
function Bars({ spec }: { spec: Extract<ChartSpec, { kind: "bars" }> }) {
  const { ref, shown } = useGrowIn<HTMLUListElement>()
  const { hover, bind, dim } = useHover<number>()
  const max = spec.max ?? Math.max(...spec.data.map((d) => d.value))
  const keyIndex = spec.data.findIndex((d) => d.highlight)
  const key = keyIndex === -1 ? 0 : keyIndex
  return (
    <ul ref={ref} className="flex flex-col gap-3">
      {spec.data.map((d, i) => (
        <li
          key={d.label}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 min-[810px]:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_3.5rem]"
        >
          <span className={cn("sk-small", d.tone === "context" ? "text-sk-muted" : "text-sk-ink")}>{d.label}</span>
          <span className="sk-small text-right font-semibold tabular-nums text-sk-ink min-[810px]:order-last">{pct(d)}</span>
          <button
            type="button"
            aria-label={`${d.label}: ${pct(d)}`}
            {...bind(i)}
            className="relative col-span-2 block h-7 w-full cursor-default min-[810px]:col-span-1"
          >
            <span
              className={cn("absolute inset-y-0 left-0 rounded-[8px] transition-[transform,opacity]", EASE)}
              style={{
                width: `${Math.max(1.5, (d.value / max) * 100)}%`,
                background: tone(d, i === key),
                transformOrigin: "left",
                transform: shown ? "scaleX(1)" : "scaleX(0)",
                transitionDelay: `${i * 50}ms`,
                opacity: dim(i),
              }}
            />
            {hover === i ? <Tip label={d.label} value={pct(d)} note={spec.base} /> : null}
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Vertical columns over ordered bands (a histogram); the tallest is ink. */
function Columns({ spec }: { spec: Extract<ChartSpec, { kind: "columns" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  const { hover, bind, dim } = useHover<number>()
  const max = Math.max(...spec.data.map((d) => d.value))
  return (
    <div ref={ref}>
      <div className="flex h-[260px] items-end gap-1.5 border-b-2 border-sk-line pb-1 min-[810px]:gap-4">
        {spec.data.map((d, i) => {
          const label = d.display ?? fmt(d.value)
          return (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: ${label}`}
              {...bind(i)}
              className="relative flex h-full flex-1 cursor-default flex-col items-center justify-end"
            >
              <span className="sk-small mb-2 font-semibold tabular-nums text-sk-ink max-[374px]:text-[12px]">{label}</span>
              <span
                className={cn("block w-full max-w-[88px] rounded-[10px] transition-[transform,opacity]", EASE)}
                style={{
                  height: `${Math.max(2.5, (d.value / max) * 82)}%`,
                  background: d.value === max ? INK : GREY,
                  transformOrigin: "bottom",
                  transform: shown ? "scaleY(1)" : "scaleY(0)",
                  transitionDelay: `${i * 70}ms`,
                  opacity: dim(i),
                }}
              />
              {hover === i ? <Tip label={d.label} value={label} note={spec.base} /> : null}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex gap-2 min-[810px]:gap-4">
        {spec.data.map((d) => (
          <span key={d.label} className="sk-label flex-1 text-center text-[12px] text-sk-muted">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

function Legend({ items }: { items: { label: string; color: string; value?: string }[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 shrink-0 rounded-[4px]" style={{ background: it.color }} />
          <span className="sk-label text-[12px] text-sk-ink">
            {it.value ? <strong className="font-medium">{it.value} </strong> : null}
            {it.label}
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Parts of a whole. Whole-number shares that add up to 100 draw as a 10×10 block grid (one block
 * = 1%), like the site's dot charts; anything else draws as one segmented bar.
 */
function Split({ spec }: { spec: Extract<ChartSpec, { kind: "split" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  const { hover, bind, dim } = useHover<number>()
  const colors = spec.data.map((d, i) => (d.tone === "context" ? SOFT : i === 0 ? INK : "#8a8a8a"))
  const legend = spec.data.map((d, i) => ({ label: d.label, color: colors[i], value: d.hideValue ? undefined : pct(d) }))
  const waffle = spec.data.every((d) => Number.isInteger(d.value)) && spec.data.reduce((n, d) => n + d.value, 0) === 100

  if (waffle) {
    const cells: number[] = []
    spec.data.forEach((d, i) => cells.push(...Array<number>(d.value).fill(i)))
    return (
      <div ref={ref}>
        <div className="grid max-w-[420px] grid-cols-10 gap-[5px]">
          {cells.map((part, k) => (
            <span
              key={k}
              aria-hidden="true"
              className={cn("aspect-square rounded-[4px] transition-[transform,opacity]", EASE)}
              style={{
                background: colors[part],
                transform: shown ? "scale(1)" : "scale(0.3)",
                opacity: shown ? dim(part) : 0,
                transitionDelay: `${(k % 10) * 25 + Math.floor(k / 10) * 35}ms`,
              }}
            />
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {spec.data.map((d, i) => (
            <button
              key={d.label}
              type="button"
              {...bind(i)}
              aria-label={`${d.label}: ${pct(d)}`}
              className="relative flex cursor-default items-center gap-2 rounded-sk-pill bg-sk-surface-2 px-3 py-2"
            >
              <span aria-hidden="true" className="size-3.5 rounded-[4px]" style={{ background: colors[i] }} />
              <span className="sk-label text-[12px] text-sk-ink">
                <strong className="font-medium">{pct(d)}</strong> {d.label}
              </span>
              {hover === i ? <Tip label={d.label} value={pct(d)} note={spec.base} /> : null}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div ref={ref}>
      <div className="flex h-14 w-full gap-[4px]">
        {spec.data.map((d, i) => (
          <button
            key={d.label}
            type="button"
            aria-label={`${d.label}: ${d.hideValue ? "share not stated separately" : pct(d)}`}
            {...bind(i)}
            className={cn("relative h-full cursor-default rounded-[10px] transition-[transform,opacity]", EASE)}
            style={{
              width: `${d.value}%`,
              background: colors[i],
              transformOrigin: "left",
              transform: shown ? "scaleX(1)" : "scaleX(0)",
              transitionDelay: `${i * 120}ms`,
              opacity: dim(i),
            }}
          >
            {!d.hideValue ? (
              <span className={cn("sk-body absolute top-1/2 left-4 -translate-y-1/2 font-semibold", i === 0 ? "text-white" : "text-sk-ink")}>
                {pct(d)}
              </span>
            ) : null}
            {hover === i && !d.hideValue ? <Tip label={d.label} value={pct(d)} note={spec.base} /> : null}
          </button>
        ))}
      </div>
      <Legend items={legend} />
    </div>
  )
}

/** Two survey years per row: grey = earlier, ink = later. */
function Compare({ spec }: { spec: Extract<ChartSpec, { kind: "compare" }> }) {
  const { ref, shown } = useGrowIn<HTMLUListElement>()
  const { hover, bind, dim } = useHover<string>()
  const max = spec.max ?? 100
  const colors = [GREY, INK]
  return (
    <div>
      <ul ref={ref} className="flex flex-col gap-6">
        {spec.data.map((d, row) => (
          <li key={d.label}>
            <p className="sk-small text-sk-ink">{d.label}</p>
            <div className="mt-2 flex flex-col gap-[4px]">
              {[d.a, d.b].map((v, i) => {
                const k = `${row}-${i}`
                return (
                  <button
                    key={k}
                    type="button"
                    aria-label={`${d.label}, ${spec.series[i]}: ${v}${spec.unit}`}
                    {...bind(k)}
                    className="relative flex h-7 w-full cursor-default items-center"
                  >
                    <span
                      className={cn("h-full rounded-[8px] transition-[transform,opacity]", EASE)}
                      style={{
                        width: `${(v / max) * 100}%`,
                        background: colors[i],
                        transformOrigin: "left",
                        transform: shown ? "scaleX(1)" : "scaleX(0)",
                        transitionDelay: `${row * 80 + i * 60}ms`,
                        opacity: dim(k),
                      }}
                    />
                    <span className="sk-small ml-3 font-semibold tabular-nums text-sk-ink">
                      {v}
                      {spec.unit}
                    </span>
                    {hover === k ? <Tip label={`${d.label}, ${spec.series[i]}`} value={`${v}${spec.unit}`} note={spec.base} /> : null}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ul>
      <Legend items={spec.series.map((s, i) => ({ label: s, color: colors[i] }))} />
    </div>
  )
}

/** Before → after for one measure: grey, then ink. */
function Change({ spec }: { spec: Extract<ChartSpec, { kind: "change" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  const { hover, bind, dim } = useHover<number>()
  const items = [spec.from, spec.to]
  const max = Math.max(spec.from.value, spec.to.value)
  return (
    <div ref={ref}>
      <div className="flex h-[210px] items-end gap-4 border-b-2 border-sk-line pb-1">
        {items.map((d, i) => (
          <button
            key={d.label}
            type="button"
            aria-label={`${d.label}: ${d.display}`}
            {...bind(i)}
            className="relative flex h-full flex-1 cursor-default flex-col items-center justify-end"
          >
            <span className="sk-h6 mb-2 tabular-nums text-sk-ink">{d.display}</span>
            <span
              className={cn("block w-full max-w-[120px] rounded-[10px] transition-[transform,opacity]", EASE)}
              style={{
                height: `${(d.value / max) * 76}%`,
                background: i === 0 ? GREY : INK,
                transformOrigin: "bottom",
                transform: shown ? "scaleY(1)" : "scaleY(0)",
                transitionDelay: `${i * 150}ms`,
                opacity: dim(i),
              }}
            />
            {hover === i ? <Tip label={d.label} value={d.display} note={spec.base} /> : null}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-4">
        {items.map((d) => (
          <span key={d.label} className="sk-label flex-1 text-center text-[12px] text-sk-muted">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/** "Almost 1 in 4": four dollar blocks, one ink. */
function Coins({ spec }: { spec: Extract<ChartSpec, { kind: "coins" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  return (
    <div ref={ref} className="flex flex-col gap-6">
      <div className="grid max-w-[420px] grid-cols-4 gap-2" aria-hidden="true">
        {Array.from({ length: spec.of }).map((_, i) => (
          <span
            key={i}
            className={cn("flex aspect-square items-center justify-center rounded-[14px] transition-[transform,opacity]", EASE)}
            style={{
              background: i < spec.filled ? INK : GREY,
              transform: shown ? "scale(1)" : "scale(0.6)",
              opacity: shown ? 1 : 0,
              transitionDelay: `${i * 90}ms`,
            }}
          >
            <span className={cn("sk-h3 font-sk-mono", i < spec.filled ? "text-white" : "text-sk-ink/50")}>$</span>
          </span>
        ))}
      </div>
      <p className="sk-body-l max-w-[420px] text-sk-ink">
        <strong className="font-semibold">{spec.display}</strong> {spec.label}
      </p>
    </div>
  )
}

export function StatChart({ spec, source, index }: { spec: ChartSpec; source?: StatSource; index?: string }) {
  const titleId = useId()
  return (
    <figure aria-labelledby={titleId} className="flex h-full flex-col rounded-sk-large bg-sk-surface p-6 min-[810px]:p-8">
      <figcaption className="mb-7 flex flex-col gap-2">
        <span className="flex items-baseline justify-between gap-4">
          <span id={titleId} className="sk-label leading-[1.4] text-sk-ink">
            {spec.title}
          </span>
          {index ? <span className="sk-label shrink-0 text-sk-muted">{index}</span> : null}
        </span>
        {spec.subtitle ? <span className="sk-small text-sk-muted">{spec.subtitle}</span> : null}
      </figcaption>
      <div className="flex-1">
        {spec.kind === "bars" ? <Bars spec={spec} /> : null}
        {spec.kind === "columns" ? <Columns spec={spec} /> : null}
        {spec.kind === "split" ? <Split spec={spec} /> : null}
        {spec.kind === "compare" ? <Compare spec={spec} /> : null}
        {spec.kind === "change" ? <Change spec={spec} /> : null}
        {spec.kind === "coins" ? <Coins spec={spec} /> : null}
      </div>
      <div className="mt-6 flex flex-col gap-1 border-t border-sk-line pt-4">
        {spec.base ? <p className="sk-small text-sk-muted">{spec.base}</p> : null}
        {source ? (
          <p className="sk-small text-sk-muted">
            Source:{" "}
            <a href={source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-sk-ink">
              {source.publisher}, {source.published}
            </a>
          </p>
        ) : null}
      </div>
      {spec.kind !== "coins" ? <DataTable spec={spec} /> : null}
    </figure>
  )
}
