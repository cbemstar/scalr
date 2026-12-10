/**
 * 7. How it works (STORCK “Case study”): same 4×328 grid and card styles, but no invented
 * results — the four steps of the AI process. Big image card (step 1), triangle card (step 2:
 * the audit's opportunity map), dot card (step 3: baseline), line card (step 4: monthly report).
 * Charts are illustrative shapes and say so.
 */
import Link from "next/link"

import { howItWorks as h } from "@/content/v4/home"

import { ArrowRight, TrendingUp } from "../icons"
import { ParallaxImage } from "../parallax-image"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { DotChart, LineChart, TierTriangles } from "./charts"

function StepCard({
  step,
  title,
  body,
  children,
}: {
  step: string
  title: string
  body: string
  children: React.ReactNode
}) {
  return (
    <article className="flex h-full flex-col gap-6 rounded-sk-large bg-sk-surface p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="sk-label text-sk-muted">{step}</p>
          <h3 className="sk-h5 mt-3">{title}</h3>
        </div>
        <TrendingUp className="size-7 shrink-0" />
      </div>
      <div className="mt-auto">{children}</div>
      <p className="sk-body text-sk-muted">{body}</p>
    </article>
  )
}

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={h.intro.label} title={h.intro.title} titleId="how-title" />

      <div className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-4 min-[1200px]:gap-x-8">
        {/* Step 1 — image card */}
        <Reveal className="min-[810px]:col-span-2 min-[1200px]:row-span-2">
          <ParallaxImage
            src={h.image.image.src}
            alt={h.image.image.alt}
            sizes="(min-width: 1200px) 688px, 100vw"
            frameClassName="sk-on-dark h-[520px] rounded-sk-large bg-sk-ink min-[1200px]:h-[692px]"
            className="grayscale"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-sk-ink/90 via-sk-ink/30 to-sk-ink/40" />
            <div className="absolute inset-0 flex flex-col justify-between p-8 text-white min-[810px]:p-10">
              <p className="sk-label">{h.image.step}</p>
              <div className="flex flex-col gap-5">
                <h3 className="sk-h3 max-w-[460px]">{h.image.title}</h3>
                <Link
                  href={h.image.link.href}
                  {...(/^https?:/.test(h.image.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="sk-focus-light group sk-label inline-flex min-h-11 w-fit items-center gap-2 underline decoration-1 underline-offset-4"
                >
                  {h.image.link.label}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </ParallaxImage>
        </Reveal>

        {/* Step 2 — triangle card */}
        <Reveal delay={0.3} className="min-[1200px]:row-span-2">
          <article className="flex h-full flex-col rounded-sk-large bg-sk-surface p-2">
            <div className="flex flex-1 flex-col items-center justify-center gap-8 rounded-sk-panel bg-sk-surface-2 px-6 py-12">
              <TierTriangles tiers={h.map.tiers} />
            </div>
            <div className="flex flex-col gap-2 px-6 pt-6 pb-6">
              <p className="sk-label text-sk-muted">{h.map.step}</p>
              <h3 className="sk-h5">{h.map.title}</h3>
              <p className="sk-body text-sk-muted">{h.map.body}</p>
            </div>
          </article>
        </Reveal>

        {/* Step 3 — dots */}
        <Reveal delay={0.4}>
          <StepCard step={h.baseline.step} title={h.baseline.title} body={h.baseline.body}>
            <DotChart />
          </StepCard>
        </Reveal>

        {/* Step 4 — line */}
        <Reveal delay={0.5}>
          <StepCard step={h.report.step} title={h.report.title} body={h.report.body}>
            <LineChart />
          </StepCard>
        </Reveal>
      </div>
    </section>
  )
}
