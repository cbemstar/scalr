/**
 * 7. How it works (STORCK “Case study”): the four steps of a website job, from the same list as the
 * Website design page. Big image card (the call), a site map (plan), a page draft (design) and a
 * launch list. No results are claimed anywhere here.
 */
import Link from "next/link"

import { howItWorks as h } from "@/content/v4/home"

import { ArrowRight } from "../icons"
import { ParallaxImage } from "../parallax-image"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { LaunchList, PageDraft, SiteMap } from "./step-art"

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
      <div>
        <p className="sk-label text-sk-muted">{step}</p>
        <h3 className="sk-h5 mt-3">{title}</h3>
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
        {/* Step 1: image card, as tall as the two small cards beside it */}
        <Reveal className="min-[810px]:col-span-2 min-[1200px]:row-span-2">
          <ParallaxImage
            src={h.call.image.src}
            alt={h.call.image.alt}
            sizes="(min-width: 1200px) 688px, 100vw"
            frameClassName="sk-on-dark h-[520px] rounded-sk-large bg-sk-ink min-[1200px]:h-full min-[1200px]:min-h-[692px]"
            /* On phones the calendar moves up, clear of the text. */
            layerClassName="max-[809px]:bottom-[130px]"
            className="grayscale"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-sk-ink/90 via-sk-ink/30 to-sk-ink/40" />
            <div className="absolute inset-0 flex flex-col justify-between p-8 text-white min-[810px]:p-10">
              <p className="sk-label">Step 1</p>
              <div className="flex flex-col gap-4">
                <h3 className="sk-h3">{h.call.title}</h3>
                <p className="sk-body-l max-w-[460px] text-sk-paper">{h.call.body}</p>
                <Link
                  href={h.call.link.href}
                  {...(/^https?:/.test(h.call.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="sk-focus-light group sk-label inline-flex min-h-11 w-fit items-center gap-2 underline decoration-1 underline-offset-4"
                >
                  {h.call.link.label}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </ParallaxImage>
        </Reveal>

        {/* Step 2: site map */}
        <Reveal delay={0.3} className="min-[1200px]:row-span-2">
          <article className="flex h-full flex-col rounded-sk-large bg-sk-surface p-2">
            <div className="flex flex-1 flex-col items-center justify-center rounded-sk-panel bg-sk-surface-2 px-6 py-12">
              <SiteMap pages={h.plan.pages} />
            </div>
            <div className="flex flex-col gap-2 px-6 pt-6 pb-6">
              <p className="sk-label text-sk-muted">Step 2</p>
              <h3 className="sk-h5">{h.plan.title}</h3>
              <p className="sk-body text-sk-muted">{h.plan.body}</p>
            </div>
          </article>
        </Reveal>

        {/* Step 3: page draft */}
        <Reveal delay={0.4}>
          <StepCard step="Step 3" title={h.build.title} body={h.build.body}>
            <PageDraft />
          </StepCard>
        </Reveal>

        {/* Step 4: launch list. Across both columns on tablets, where it would sit alone. */}
        <Reveal delay={0.5} className="min-[810px]:max-[1199px]:col-span-2">
          <StepCard step="Step 4" title={h.launch.title} body={h.launch.body}>
            <LaunchList items={h.launch.checks} />
          </StepCard>
        </Reveal>
      </div>
    </section>
  )
}
