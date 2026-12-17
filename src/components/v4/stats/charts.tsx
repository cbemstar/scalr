"use client"

/**
 * Charts for /nz-small-business-statistics. Plain HTML/CSS marks (no chart library), one-hue
 * Scalr navy ramp validated with the dataviz validator (ordinal, light surface #fff):
 * #9fb0cc → #7086ab → #3e5075; single-series bars use the accent #4a5f86 (6:1 on white).
 * Context bars ("None", "Don't know") are neutral grey. Every chart has hover/focus tooltips,
 * a visible value on each mark and a "View as table" fallback. Marks grow in when scrolled into
 * view, unless reduced motion is on or JS is off (then they render at full size).
 */
import { useEffect, useId, useRef, useState } from "react"

import type { ChartSpec, StatSource } from "@/content/v4/nz-stats"
import { cn } from "@/lib/utils"

const NAVY = { light: "#9fb0cc", mid: "#7086ab", dark: "#3e5075", main: "#4a5f86", context: "#cccccc" }

function useGrowIn<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [shown, setShown] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight * 0.9) return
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

function Tip({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute -top-2 left-1/2 z-10 w-max max-w-[260px] -translate-x-1/2 -translate-y-full rounded-sk-button bg-sk-ink px-3 py-2 text-left text-sk-paper shadow-lg"
    >
      <p className="sk-small text-sk-muted-dark">{label}</p>
      <p className="sk-body font-semibold">{value}</p>
      {note ? <p className="sk-small mt-0.5 text-sk-muted-dark">{note}</p> : null}
    </div>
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
          : spec.data.map((d) => [d.label, d.display ?? (spec.kind === "columns" ? fmt(d.value) : `${d.value}%`)])
  return (
    <details className="mt-4">
      <summary className="sk-small cursor-pointer text-sk-muted underline underline-offset-2 hover:text-sk-ink">View as table</summary>
      <table className="sk-small mt-3 w-full border-collapse text-left">
        <caption className="sr-only">{spec.title}</caption>
        <tbody>
          {rows.map(([l, v]) => (
            <tr key={l} className="border-b border-sk-line last:border-0">
              <th scope="row" className="py-1.5 pr-4 font-medium text-sk-ink">
                {l}
              </th>
              <td className="py-1.5 text-right tabular-nums text-sk-ink">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

/** Horizontal bars, 0–100%, sorted as given. */
function Bars({ spec }: { spec: Extract<ChartSpec, { kind: "bars" }> }) {
  const { ref, shown } = useGrowIn<HTMLUListElement>()
  const [hover, setHover] = useState<number | null>(null)
  const max = spec.max ?? 100
  return (
    <ul ref={ref} className="flex flex-col gap-3">
      {spec.data.map((d, i) => {
        const pct = Math.max(1, (d.value / max) * 100)
        const color = d.tone === "context" ? NAVY.context : NAVY.main
        return (
          <li key={d.label} className="relative">
            <div className="flex items-baseline justify-between gap-4">
              <span className="sk-small text-sk-ink">{d.label}</span>
              <span className="sk-small font-semibold tabular-nums text-sk-ink">{d.display ?? `${d.value}%`}</span>
            </div>
            <button
              type="button"
              aria-label={`${d.label}: ${d.display ?? `${d.value}%`}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative mt-1.5 block h-3.5 w-full cursor-default rounded-full bg-sk-surface-2 outline-offset-2"
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  width: `${pct}%`,
                  background: color,
                  transformOrigin: "left",
                  transform: shown ? "scaleX(1)" : "scaleX(0)",
                  transitionDelay: `${i * 50}ms`,
                  opacity: hover === null || hover === i ? 1 : 0.55,
                }}
              />
              {hover === i ? <Tip label={d.label} value={d.display ?? `${d.value}%`} note={spec.base} /> : null}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Vertical columns (a histogram over ordered bands), scaled to the largest value. */
function Columns({ spec }: { spec: Extract<ChartSpec, { kind: "columns" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...spec.data.map((d) => d.value))
  return (
    <div ref={ref}>
      <div className="flex h-[240px] items-end gap-2 border-b border-sk-line min-[810px]:gap-4">
        {spec.data.map((d, i) => {
          const h = Math.max(2, (d.value / max) * 100)
          const label = d.display ?? fmt(d.value)
          return (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: ${label}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative flex h-full flex-1 cursor-default flex-col items-center justify-end"
            >
              <span className="sk-small mb-1.5 font-semibold tabular-nums text-sk-ink">{label}</span>
              <span
                className="block w-full max-w-[96px] rounded-t-[4px] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  height: `${h}%`,
                  background: NAVY.main,
                  transformOrigin: "bottom",
                  transform: shown ? "scaleY(1)" : "scaleY(0)",
                  transitionDelay: `${i * 70}ms`,
                  opacity: hover === null || hover === i ? 1 : 0.55,
                }}
              />
              {hover === i ? <Tip label={d.label} value={label} note={spec.base} /> : null}
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2 min-[810px]:gap-4">
        {spec.data.map((d) => (
          <span key={d.label} className="sk-small flex-1 text-center text-sk-muted">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/** One 100% bar split into parts (ordinal navy ramp, dark first). */
function Split({ spec }: { spec: Extract<ChartSpec, { kind: "split" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const ramp = [NAVY.dark, NAVY.mid, NAVY.light]
  return (
    <div ref={ref}>
      <div className="flex h-12 w-full gap-[2px]">
        {spec.data.map((d, i) => {
          const color = d.tone === "context" ? NAVY.context : ramp[i] ?? NAVY.light
          const shownLabel = d.display ?? `${d.value}%`
          return (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: ${d.hideValue ? "share not stated separately" : shownLabel}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative h-full cursor-default first:rounded-l-[8px] last:rounded-r-[8px] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                width: `${d.value}%`,
                background: color,
                transformOrigin: "left",
                transform: shown ? "scaleX(1)" : "scaleX(0)",
                transitionDelay: `${i * 120}ms`,
                opacity: hover === null || hover === i ? 1 : 0.6,
                borderRadius: i === 0 ? "8px 0 0 8px" : i === spec.data.length - 1 ? "0 8px 8px 0" : 0,
              }}
            >
              {hover === i && !d.hideValue ? <Tip label={d.label} value={shownLabel} note={spec.base} /> : null}
            </button>
          )
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {spec.data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-[3px]"
              style={{ background: d.tone === "context" ? NAVY.context : ramp[i] ?? NAVY.light }}
            />
            <span className="sk-small text-sk-ink">
              {d.hideValue ? null : <strong className="font-semibold tabular-nums">{d.display ?? `${d.value}%`} </strong>}
              {d.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Paired bars for two survey years (light = earlier, dark = later). */
function Compare({ spec }: { spec: Extract<ChartSpec, { kind: "compare" }> }) {
  const { ref, shown } = useGrowIn<HTMLUListElement>()
  const [hover, setHover] = useState<string | null>(null)
  const max = spec.max ?? 100
  const colors = [NAVY.light, NAVY.dark]
  return (
    <div>
      <ul className="mb-4 flex gap-6" aria-label="Legend">
        {spec.series.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3 rounded-[3px]" style={{ background: colors[i] }} />
            <span className="sk-small text-sk-ink">{s}</span>
          </li>
        ))}
      </ul>
      <ul ref={ref} className="flex flex-col gap-5">
        {spec.data.map((d, row) => (
          <li key={d.label}>
            <p className="sk-small text-sk-ink">{d.label}</p>
            <div className="mt-1.5 flex flex-col gap-[2px]">
              {[d.a, d.b].map((v, i) => {
                const key = `${row}-${i}`
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`${d.label}, ${spec.series[i]}: ${v}${spec.unit}`}
                    onMouseEnter={() => setHover(key)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(key)}
                    onBlur={() => setHover(null)}
                    className="relative flex h-5 w-full cursor-default items-center"
                  >
                    <span
                      className="h-full rounded-r-[4px] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                      style={{
                        width: `${(v / max) * 100}%`,
                        background: colors[i],
                        transformOrigin: "left",
                        transform: shown ? "scaleX(1)" : "scaleX(0)",
                        transitionDelay: `${row * 80 + i * 60}ms`,
                        opacity: hover === null || hover === key ? 1 : 0.55,
                      }}
                    />
                    <span className="sk-small ml-2 font-semibold tabular-nums text-sk-ink">
                      {v}
                      {spec.unit}
                    </span>
                    {hover === key ? <Tip label={`${d.label}, ${spec.series[i]}`} value={`${v}${spec.unit}`} note={spec.base} /> : null}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Before → after for one measure (two columns on one axis). */
function Change({ spec }: { spec: Extract<ChartSpec, { kind: "change" }> }) {
  const { ref, shown } = useGrowIn<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const items = [spec.from, spec.to]
  const max = Math.max(spec.from.value, spec.to.value)
  return (
    <div ref={ref} className="flex h-[200px] items-end gap-6 border-b border-sk-line px-2">
      {items.map((d, i) => (
        <button
          key={d.label}
          type="button"
          aria-label={`${d.label}: ${d.display}`}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(null)}
          onFocus={() => setHover(i)}
          onBlur={() => setHover(null)}
          className="relative flex h-full flex-1 cursor-default flex-col items-center justify-end"
        >
          <span className="sk-body mb-1.5 font-semibold tabular-nums text-sk-ink">{d.display}</span>
          <span
            className="block w-full max-w-[88px] rounded-t-[4px] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              height: `${(d.value / max) * 78}%`,
              background: i === 0 ? NAVY.light : NAVY.dark,
              transformOrigin: "bottom",
              transform: shown ? "scaleY(1)" : "scaleY(0)",
              transitionDelay: `${i * 150}ms`,
              opacity: hover === null || hover === i ? 1 : 0.6,
            }}
          />
          <span className="sk-small mt-2 text-sk-muted">{d.label}</span>
          {hover === i ? <Tip label={d.label} value={d.display} note={spec.base} /> : null}
        </button>
      ))}
    </div>
  )
}

/** "Almost 1 in 4": four dollar coins, one filled. */
function Coins({ spec }: { spec: Extract<ChartSpec, { kind: "coins" }> }) {
  return (
    <div className="flex items-center gap-6">
      <div className="flex gap-3" aria-hidden="true">
        {Array.from({ length: spec.of }).map((_, i) => (
          <svg key={i} viewBox="0 0 48 48" className="size-14 min-[810px]:size-16">
            <circle cx="24" cy="24" r="21" fill={i < spec.filled ? NAVY.main : "none"} stroke={i < spec.filled ? NAVY.main : NAVY.light} strokeWidth="3" />
            <text x="24" y="31" textAnchor="middle" fontSize="20" fontWeight="700" fill={i < spec.filled ? "#fff" : NAVY.light}>
              $
            </text>
          </svg>
        ))}
      </div>
      <p className="sk-body max-w-[260px] text-sk-ink">
        <strong className="font-semibold">{spec.display}</strong> {spec.label}
      </p>
    </div>
  )
}

export function StatChart({ spec, source }: { spec: ChartSpec; source?: StatSource }) {
  const titleId = useId()
  return (
    <figure aria-labelledby={titleId} className="rounded-sk-large bg-sk-surface p-6 min-[810px]:p-8">
      <figcaption className="mb-6 flex flex-col gap-1">
        <span id={titleId} className="sk-h6 text-sk-ink">
          {spec.title}
        </span>
        {spec.subtitle ? <span className="sk-small text-sk-muted">{spec.subtitle}</span> : null}
      </figcaption>
      {spec.kind === "bars" ? <Bars spec={spec} /> : null}
      {spec.kind === "columns" ? <Columns spec={spec} /> : null}
      {spec.kind === "split" ? <Split spec={spec} /> : null}
      {spec.kind === "compare" ? <Compare spec={spec} /> : null}
      {spec.kind === "change" ? <Change spec={spec} /> : null}
      {spec.kind === "coins" ? <Coins spec={spec} /> : null}
      <div className={cn("mt-5 flex flex-col gap-1 border-t border-sk-line pt-4")}>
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
