/**
 * About “Main”: sticky photo (660×810, top 96px, desktop only) beside a 600px column with the
 * intro (H2 + lead + button), 2×2 counters, and “Our approach” + tools marquee.
 * Below 1200px: photo first (630 tall, not sticky), then the column; counters stack.
 */
import Image from "next/image"

import { aboutApproach, aboutIntro, aboutStats } from "@/content/v3/about"
import { tools } from "@/content/v3/home"

import { Button } from "../button"
import { Marquee } from "../marquee"
import { AboutStatCard } from "./stat-card"

export function AboutIntro() {
  return (
    <section
      aria-labelledby="lx-about-intro-title"
      className="lx-container py-[120px] min-[1200px]:py-[200px]"
    >
      <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start">
        <div className="relative h-[630px] w-full overflow-hidden rounded-lx-card min-[1200px]:sticky min-[1200px]:top-24 min-[1200px]:h-[810px] min-[1200px]:flex-1">
          <Image
            src={aboutIntro.image.src}
            alt={aboutIntro.image.alt}
            fill
            sizes="(min-width: 1200px) 660px, calc(100vw - 40px)"
            className="object-cover"
            data-placeholder={aboutIntro.imagePlaceholder || undefined}
          />
        </div>

        <div className="flex w-full flex-col items-center gap-10 min-[1200px]:flex-1 min-[1200px]:gap-20">
          <div className="flex w-full flex-col items-start gap-8 min-[1200px]:max-w-[600px]">
            <div className="flex flex-col gap-6">
              <h2 id="lx-about-intro-title" className="lx-h2 text-lx-text">
                {aboutIntro.title}
              </h2>
              <p className="lx-lead text-lx-muted">{aboutIntro.lead}</p>
            </div>
            <Button label={aboutIntro.button.label} href={aboutIntro.button.href} variant="primary" />
          </div>

          <ul
            aria-label={aboutStats.label}
            className="grid w-full grid-cols-1 gap-3 min-[600px]:grid-cols-2 min-[1200px]:max-w-[600px]"
          >
            {aboutStats.items.map((stat) => (
              <li key={stat.label} className="flex">
                <AboutStatCard stat={stat} className="w-full" />
              </li>
            ))}
          </ul>

          <div className="flex w-full flex-col gap-6 min-[1200px]:max-w-[600px]">
            <h2 className="lx-h2 text-lx-text">{aboutApproach.title}</h2>
            <div className="flex flex-col gap-4 pb-5">
              {aboutApproach.paragraphs.map((p) => (
                <p key={p} className="lx-lead text-lx-muted">
                  {p}
                </p>
              ))}
            </div>
            <Marquee label={tools.heading} gap={16}>
              {tools.items.map((name) => (
                <li
                  key={name}
                  className="flex h-[100px] w-[140px] shrink-0 items-center justify-center rounded-lx-tile bg-lx-surface px-3 text-center text-[17px] leading-[1.1] font-semibold tracking-[-0.03em] text-lx-muted"
                >
                  {name}
                </li>
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </section>
  )
}
