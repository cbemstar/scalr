"use client"

/**
 * /renders — 3. How it works: four numbered cards, the first (the client's only step) in ink.
 * The flow from step to step is shown two ways:
 * - 1200px and up: a rail above the cards, one icon per step, joined by arrows with the Magic UI
 *   Animated Beam (src/components/v4/craftwork/animated-beam.tsx) running 1 → 2 → 3 → 4, in the
 *   light-page colours (navy beam on a faint ink line).
 * - Below that: the cards stack, with a down arrow between each.
 * Titles and text start at the same height on every card.
 * Under the cards, an example image ("You send, you get") opens in the shared zoom viewer.
 */
import { createRef, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { ArrowDown, ArrowRight, Download, Eye, Maximize2, Sparkles, Upload, type LucideIcon } from "lucide-react"

import { rendersSteps as s } from "@/content/v4/renders"
import { cn } from "@/lib/utils"

import { AnimatedBeam } from "../craftwork/animated-beam"
import { SK_DESKTOP_QUERY, useMediaQuery } from "../motion"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { Viewer } from "./gallery"

const stepIcons: LucideIcon[] = [Upload, Sparkles, Eye, Download]

/** Each beam starts as the one before it ends, so the light travels the whole flow in order. */
const BEAM_DURATION = 1.6

export function RendersSteps() {
  const railRef = useRef<HTMLDivElement>(null)
  const count = s.steps.length
  const nodes = useMemo(() => Array.from({ length: count }, () => createRef<HTMLDivElement>()), [count])
  const arrows = useMemo(() => Array.from({ length: count }, () => createRef<HTMLSpanElement>()), [count])
  const wide = useMediaQuery(SK_DESKTOP_QUERY)
  const pause = BEAM_DURATION * (count - 2) + 1.2
  const [zoom, setZoom] = useState(false)

  return (
    <section aria-labelledby="steps-title" className="sk-container sk-section">
      <SectionIntro label={s.label} title={s.title} titleId="steps-title" />

      {/* Rail: wide screens only. Decorative; the cards carry the content. */}
      <div ref={railRef} aria-hidden="true" className="relative mt-16 hidden grid-cols-4 gap-6 min-[1200px]:grid">
        {s.steps.map((step, i) => {
          const Icon = stepIcons[i]
          return (
            <div key={step.title} className="relative flex items-center px-8">
              {i > 0 ? (
                <span
                  ref={arrows[i]}
                  className="absolute top-1/2 left-0 flex size-6 -translate-x-[calc(50%+12px)] -translate-y-1/2 items-center justify-center text-sk-ink"
                >
                  <ArrowRight className="size-4" strokeWidth={2.25} />
                </span>
              ) : null}
              <div
                ref={nodes[i]}
                className={cn(
                  "relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full",
                  i === 0 ? "bg-sk-ink text-sk-note" : "bg-white text-sk-ink ring-1 ring-sk-line"
                )}
              >
                <Icon className="size-6" strokeWidth={1.75} />
              </div>
            </div>
          )
        })}
        {wide
          ? nodes.slice(0, -1).map((from, i) => (
              <AnimatedBeam
                key={i}
                containerRef={railRef}
                fromRef={from}
                toRef={arrows[i + 1]}
                pathColor="#111212"
                pathOpacity={0.15}
                gradientStartColor="#4a5f86"
                gradientStopColor="#111212"
                startXOffset={28}
                endXOffset={-8}
                delay={i * BEAM_DURATION}
                duration={BEAM_DURATION + 0.8}
                repeatDelay={pause}
              />
            ))
          : null}
      </div>

      <ol className="mt-12 grid gap-12 min-[1200px]:mt-6 min-[1200px]:grid-cols-4 min-[1200px]:gap-6">
        {s.steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={0.1 + i * 0.1} className="relative">
            {i > 0 ? (
              <span
                aria-hidden="true"
                className="absolute -top-10 left-1/2 flex size-8 -translate-x-1/2 items-center justify-center rounded-full bg-white text-sk-ink ring-1 ring-sk-line min-[1200px]:hidden"
              >
                <ArrowDown className="size-4" strokeWidth={2} />
              </span>
            ) : null}
            <article
              className={cn(
                "flex h-full flex-col gap-10 rounded-sk-large p-6 min-[810px]:p-8",
                i === 0 ? "sk-on-dark bg-sk-ink text-sk-paper" : "bg-sk-surface"
              )}
            >
              <span className={cn("sk-label", i === 0 ? "text-sk-note" : "text-sk-muted")}>
                {String(i + 1).padStart(2, "0")} {i === 0 ? "· You" : "· Scalr"}
              </span>
              <div className="flex flex-col gap-3">
                <h3 className="sk-h4 min-[1200px]:min-h-[2lh]">{step.title}</h3>
                <p className={cn("sk-body-l", i === 0 ? "text-sk-paper/80" : "text-sk-muted")}>{step.body}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </ol>

      {s.example ? (
        <Reveal className="mx-auto mt-12 max-w-[1100px] min-[1200px]:mt-16">
          <figure className="flex flex-col gap-4">
            <button
              type="button"
              onClick={() => setZoom(true)}
              aria-label="View the example full size"
              className="group relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-sk-large bg-[#f5f5f5] ring-1 ring-sk-line focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
            >
              <Image src={s.example.src} alt={s.example.alt} fill sizes="(min-width: 1200px) 1100px, 100vw" className="object-contain" />
              <span className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-white/95 text-sk-ink shadow-[0_6px_20px_rgb(0_0_0/0.18)] transition-[background-color,transform] duration-200 group-hover:scale-105 group-hover:bg-white">
                <Maximize2 className="size-4" aria-hidden="true" />
              </span>
            </button>
            <figcaption className="sk-body text-center text-sk-muted">{s.example.caption}</figcaption>
          </figure>
        </Reveal>
      ) : null}
      {zoom && s.example ? (
        <Viewer
          items={[{ title: "You send, you get", drawing: s.example }]}
          index={0}
          view="drawing"
          onIndex={() => {}}
          onView={() => {}}
          onClose={() => setZoom(false)}
          caption="Made from a sample drawing"
        />
      ) : null}
    </section>
  )
}
