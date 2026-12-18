"use client"

// Layout adapted from Feature Video Tabs, Craftwork Motion UI by Craftwork
// Copyright (c) 2026 Craftwork. Craftwork License, use in your projects, no resale: https://craftwork.design/license#components
// Via craftwork.design
/**
 * 5. Services: dark panel (r32) with the giant dark-gradient title, then one tab per service on the
 * left and one media panel on the right. The active tab plays for a few seconds while a 2px line
 * fills under it, then hands over to the next; it pauses on hover, keyboard focus, off-screen and
 * on a hidden page, and never auto-advances under reduced motion. The panel holds the service's
 * illustration (all four in the same 4:3 frame), what's included and the tools used.
 * Phone: the tabs become a swipeable row with the active service's text and panel below.
 */
import { motion, useMotionValue, useReducedMotion } from "motion/react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react"

import { services } from "@/content/v4/home"
import { cn } from "@/lib/utils"

import { GiantTitle } from "../giant-title"
import { ServiceLogos } from "./service-logos"

const DURATION = 7000

type Service = (typeof services.items)[number]

function Steps({ s }: { s: Service }) {
  if (!("steps" in s) || !s.steps) return null
  return (
    <ol aria-label={`How ${s.title} runs`} className="sk-label mt-3 flex flex-wrap items-center gap-2 text-sk-muted-dark">
      {s.steps.map((step, j) => (
        <li key={step} className="flex items-center gap-2">
          {j > 0 ? <span aria-hidden="true">→</span> : null}
          <span className="text-sk-paper">{step}</span>
        </li>
      ))}
    </ol>
  )
}

function ServiceLink({ s }: { s: Service }) {
  const link = "link" in s ? (s as { link?: { label: string; href: string } }).link : undefined
  if (!link) return null
  return (
    <Link
      href={link.href}
      className="sk-label mt-3 inline-block w-fit text-sk-paper underline decoration-1 underline-offset-4 transition-colors hover:text-sk-muted-dark"
    >
      {link.label} →
    </Link>
  )
}

export function Services() {
  const items = services.items
  const n = items.length
  const uid = useId()
  const reduced = !!useReducedMotion()
  const [active, setActive] = useState(0)

  const rootRef = useRef<HTMLElement>(null)
  const [onScreen, setOnScreen] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [hover, setHover] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    const vis = () => setPageVisible(document.visibilityState === "visible")
    document.addEventListener("visibilitychange", vis)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", vis)
    }
  }, [])

  // One rAF clock for the active tab drives the progress line, then hands over to the next tab.
  const progress = useMotionValue(0)
  const elapsed = useRef(0)
  const running = !reduced && onScreen && pageVisible && !hover && !focusIn
  useEffect(() => {
    elapsed.current = 0
    progress.set(0)
  }, [active, progress])
  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      elapsed.current += Math.min(64, now - last)
      last = now
      progress.set(Math.min(1, elapsed.current / DURATION))
      if (elapsed.current >= DURATION) {
        setActive((a) => (a + 1) % n)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, active, n, progress])

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const select = (i: number) => {
    setActive(i)
    tabRefs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduced ? "auto" : "smooth" })
  }
  const onKey = (e: KeyboardEvent, i: number) => {
    const next = ["ArrowDown", "ArrowRight"].includes(e.key)
      ? (i + 1) % n
      : ["ArrowUp", "ArrowLeft"].includes(e.key)
        ? (i - 1 + n) % n
        : e.key === "Home"
          ? 0
          : e.key === "End"
            ? n - 1
            : -1
    if (next < 0) return
    e.preventDefault()
    select(next)
    tabRefs.current[next]?.focus()
  }
  const hoverProps = {
    onPointerEnter: (e: RPointerEvent) => {
      if (e.pointerType === "mouse") setHover(true)
    },
    onPointerLeave: () => setHover(false),
  }

  return (
    <section
      ref={rootRef}
      id="services"
      aria-labelledby="services-title"
      className="sk-container sk-section scroll-mt-24"
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches?.(":focus-visible")) setFocusIn(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusIn(false)
      }}
    >
      <div className="sk-on-dark rounded-sk-hero bg-sk-ink text-sk-paper">
        <div className="px-4 pt-12 min-[1200px]:pt-[80px]">
          <GiantTitle id="services-title" tone="dark" estimate={4.4}>
            {services.title}
          </GiantTitle>
        </div>

        <div className="grid gap-6 px-4 pt-6 pb-12 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,560px)] min-[1000px]:gap-14 min-[1000px]:px-8 min-[1000px]:pt-10 min-[1000px]:pb-[80px] min-[1200px]:grid-cols-[minmax(0,1fr)_620px]">
          {/* Tabs: a swipeable row on phones, a full list with each service's copy from 1000px. */}
          <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] min-[1000px]:mx-0 min-[1000px]:overflow-visible min-[1000px]:px-0 [&::-webkit-scrollbar]:hidden">
            <div
              {...hoverProps}
              role="tablist"
              aria-label={services.srTitle}
              aria-orientation="vertical"
              className="flex w-max gap-6 min-[1000px]:w-auto min-[1000px]:flex-col min-[1000px]:gap-0 min-[1000px]:border-t min-[1000px]:border-sk-line-dark"
            >
              {items.map((it, i) => {
                const on = i === active
                return (
                  <button
                    key={it.id}
                    ref={(el) => {
                      tabRefs.current[i] = el
                    }}
                    id={`${uid}-tab-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => select(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    className="group relative flex h-12 flex-col justify-center text-left outline-none min-[1000px]:h-auto min-[1000px]:justify-start min-[1000px]:py-7"
                  >
                    <span
                      className={cn(
                        "block transition-opacity duration-200",
                        on ? "opacity-100" : "opacity-45 group-hover:opacity-75",
                      )}
                    >
                      <span className="sk-label hidden text-sk-muted-dark min-[1000px]:block">
                        {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                      </span>
                      <span className="block text-[17px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-sk-paper min-[1000px]:mt-3 min-[1000px]:text-[34px] min-[1000px]:leading-[1.05] min-[1000px]:whitespace-normal min-[1200px]:text-[40px]">
                        {it.title}
                      </span>
                    </span>
                    {/* The open service's copy sits under its title from 1000px. */}
                    {on ? (
                      <span className="hidden min-[1000px]:block">
                        <span className="sk-body-l mt-4 block max-w-[520px] text-sk-paper/90">{it.body}</span>
                      </span>
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-sk-line-dark min-[1000px]:h-px"
                    >
                      {on ? (
                        reduced ? (
                          <span className="block h-full w-full bg-sk-paper" />
                        ) : (
                          <motion.span className="block h-full w-full origin-left bg-sk-paper" style={{ scaleX: progress }} />
                        )
                      ) : null}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Phone: the open service's copy between the tabs and the panel. All four sit in one grid
              cell so the block keeps the height of the longest and the page never jumps. */}
          <div className="grid min-[1000px]:hidden">
            {items.map((it, i) => (
              <p
                key={it.id}
                aria-hidden={i !== active}
                className={cn(
                  "sk-body-l text-sk-paper/90 transition-opacity duration-300 [grid-area:1/1]",
                  i === active ? "opacity-100" : "invisible opacity-0",
                )}
              >
                {it.body}
              </p>
            ))}
          </div>

          {/* One panel per service, stacked in one grid cell: the panel keeps the height of the
              fullest service, so the section doesn't change height as the tabs advance. */}
          <div {...hoverProps} className="grid min-[1000px]:self-start">
            {items.map((it, i) => {
              const on = i === active
              return (
                <div
                  key={it.id}
                  id={on ? `${uid}-panel` : undefined}
                  role={on ? "tabpanel" : undefined}
                  aria-labelledby={on ? `${uid}-tab-${i}` : undefined}
                  aria-hidden={!on}
                  inert={!on}
                  className={cn(
                    "flex flex-col gap-5 rounded-sk-large bg-sk-dark-4 p-3 shadow-[0_0_0_1px_rgb(255_255_255/0.08)] [grid-area:1/1] min-[1000px]:p-4",
                    "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity",
                    on ? "translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0 motion-reduce:translate-y-0",
                  )}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[#ececec]">
                    <Image
                      src={it.image.src}
                      alt={it.image.alt}
                      fill
                      loading={i === 0 ? undefined : "lazy"}
                      sizes="(min-width: 1200px) 588px, (min-width: 1000px) 528px, 100vw"
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-5 px-1 pb-1">
                    <Steps s={it} />
                    <ul aria-label={`${it.title} includes`} className="flex flex-wrap gap-2">
                      {it.tags.map((t) => (
                        <li key={t} className="sk-label rounded-sk-pill bg-white px-3 py-2 text-sk-ink">
                          {t}
                        </li>
                      ))}
                      <li className="sk-label rounded-sk-pill bg-sk-dark-2 px-3 py-2 text-sk-paper">{it.note}</li>
                    </ul>
                    <ServiceLink s={it} />
                    <div className="mt-auto">
                      <ServiceLogos serviceId={it.id} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
