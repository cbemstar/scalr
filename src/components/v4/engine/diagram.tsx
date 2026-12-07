"use client"

/**
 * /v4/engine — 3. Diagram: the business's tools → the Scalr Engine → what comes out, joined by
 * Magic UI Animated Beams (src/components/v4/craftwork/animated-beam.tsx) on a dark panel.
 *
 * ≥810px: three columns, one beam per tool into the core and one per outcome out of it.
 * Phone: the same lists stack (two-column pill grids) with one vertical beam in and one out,
 * so nothing crosses text or overflows at 360–390px. Tools are plain text pills, no logos.
 * Beams are decorative (aria-hidden); the lists carry the meaning. Reduced motion: static lines.
 */
import { createRef, useMemo, useRef } from "react"

import { engineDiagram as dg } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { AnimatedBeam } from "../craftwork/animated-beam"
import { CheckCircle } from "../icons"
import { Wordmark } from "../logo"
import { SK_TABLET_QUERY, useMediaQuery } from "../motion"
import { Reveal } from "../reveal"

/** One ref per list item (lengths come from static content). */
function useRefs(n: number) {
  return useMemo(() => Array.from({ length: n }, () => createRef<HTMLSpanElement>()), [n])
}

export function EngineDiagram() {
  const containerRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLDivElement>(null)
  const inTopRef = useRef<HTMLSpanElement>(null)
  const outTopRef = useRef<HTMLSpanElement>(null)
  const inRefs = useRefs(dg.inputs.length)
  const outRefs = useRefs(dg.outputs.length)
  const wide = useMediaQuery(SK_TABLET_QUERY)

  const pill = "sk-body relative z-10 flex min-h-12 items-center gap-2 rounded-sk-button px-4 py-2.5 leading-[1.25]"

  return (
    <section aria-labelledby="diagram-title" className="sk-container sk-section">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-hero bg-sk-ink px-4 py-14 text-sk-paper min-[810px]:px-10 min-[810px]:py-20 min-[1200px]:px-16 min-[1200px]:py-[100px]">
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-25" />

        <div className="mx-auto flex max-w-[860px] flex-col items-center gap-6 text-center">
          <Reveal>
            <h2 id="diagram-title" className="sk-h2 text-white">
              {dg.title}
            </h2>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="sk-lead max-w-[720px] text-sk-paper/85">{dg.lead}</p>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <div
            ref={containerRef}
            className="relative mx-auto mt-12 grid max-w-[1120px] gap-10 min-[810px]:mt-16 min-[810px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[810px]:items-center min-[810px]:gap-16 min-[1200px]:gap-24"
          >
            {/* Inputs */}
            <div className="flex flex-col gap-4">
              <p className="sk-label text-sk-muted-dark min-[810px]:text-left">Your tools</p>
              <ul aria-label="Tools the Engine connects to" className="grid grid-cols-2 gap-2 min-[810px]:grid-cols-1 min-[810px]:gap-3">
                {dg.inputs.map((t, i) => (
                  <li key={t} className={cn(pill, "bg-sk-dark-2 text-sk-paper ring-1 ring-white/10 ring-inset")}>
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-sk-note" />
                    {t}
                    {/* Beam port on the inner edge */}
                    <span
                      ref={inRefs[i]}
                      aria-hidden="true"
                      className="absolute top-1/2 -right-1 hidden size-2 -translate-y-1/2 rounded-full bg-sk-note min-[810px]:block"
                    />
                  </li>
                ))}
              </ul>
              <span ref={inTopRef} aria-hidden="true" className="mx-auto size-2 rounded-full bg-sk-note min-[810px]:hidden" />
            </div>

            {/* Core */}
            <div className="relative z-10 flex justify-center">
              <div
                ref={coreRef}
                className="flex size-[148px] flex-col items-center justify-center gap-2 rounded-sk-large bg-white text-sk-ink shadow-[0_0_0_8px_rgb(255_255_255/0.06),0_0_60px_rgb(253_235_180/0.25)] min-[1200px]:size-[176px]"
              >
                <Wordmark className="text-[40px] min-[1200px]:text-[48px]" />
                <span className="sk-label text-sk-muted">Engine</span>
                <span className="sr-only">{dg.core}</span>
              </div>
            </div>

            {/* Outputs */}
            <div className="flex flex-col gap-4">
              <span ref={outTopRef} aria-hidden="true" className="mx-auto size-2 rounded-full bg-sk-paper min-[810px]:hidden" />
              <p className="sk-label text-sk-muted-dark min-[810px]:text-right">What comes out</p>
              <ul aria-label="What the Engine produces" className="grid grid-cols-2 gap-2 min-[810px]:grid-cols-1 min-[810px]:gap-3">
                {dg.outputs.map((t, i) => (
                  <li key={t} className={cn(pill, "bg-white text-sk-ink")}>
                    <CheckCircle className="size-4 shrink-0" />
                    {t}
                    <span
                      ref={outRefs[i]}
                      aria-hidden="true"
                      className="absolute top-1/2 -left-1 hidden size-2 -translate-y-1/2 rounded-full bg-sk-paper ring-2 ring-sk-ink min-[810px]:block"
                    />
                  </li>
                ))}
              </ul>
            </div>

            {wide ? (
              <>
                {inRefs.map((r, i) => (
                  <AnimatedBeam
                    key={`in-${i}`}
                    containerRef={containerRef}
                    fromRef={r}
                    toRef={coreRef}
                    duration={4}
                    delay={i * 0.35}
                  />
                ))}
                {outRefs.map((r, i) => (
                  <AnimatedBeam
                    key={`out-${i}`}
                    containerRef={containerRef}
                    fromRef={coreRef}
                    toRef={r}
                    duration={4}
                    delay={1.2 + i * 0.35}
                  />
                ))}
              </>
            ) : (
              <>
                <AnimatedBeam containerRef={containerRef} fromRef={inTopRef} toRef={coreRef} vertical duration={3} />
                <AnimatedBeam containerRef={containerRef} fromRef={coreRef} toRef={outTopRef} vertical duration={3} delay={1} />
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
