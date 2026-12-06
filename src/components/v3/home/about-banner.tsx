/**
 * “Social proof” banner: full-width photo (r40 desktop / r20 below), statement + button
 * top-left, and four research stat counters. Desktop: stats sit bottom-right on the photo
 * (reference). Below 1200px the reference drops the stats; here they move under the photo
 * so the research stays visible on phones.
 */
import Image from "next/image"

import { aboutBanner } from "@/content/v3/home"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { StatCard } from "../stat-card"

export function AboutBanner() {
  return (
    <section aria-labelledby="lx-about-title" className="lx-container">
      <div className="relative isolate h-[720px] overflow-hidden rounded-lx-banner bg-lx-ink min-[1200px]:h-[810px]">
        <Image
          src={aboutBanner.image.src}
          alt={aboutBanner.image.alt}
          fill
          sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)"
          className="-z-10 object-cover"
          data-placeholder={aboutBanner.imagePlaceholder || undefined}
        />
        {/* Readability scrim for the white statement (the template relies on the photo alone). */}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,rgb(5_5_5/0.55)_0%,rgb(5_5_5/0.2)_45%,rgb(5_5_5/0)_70%)]"
        />
        <div className="absolute top-5 left-5 right-5 flex max-w-[800px] flex-col items-start gap-8 min-[1200px]:top-10 min-[1200px]:left-10 min-[1200px]:right-auto min-[1200px]:max-w-[700px]">
          <h2 id="lx-about-title" className="lx-statement text-white">
            {aboutBanner.title}
          </h2>
          <Button
            label={aboutBanner.button.label}
            href={aboutBanner.button.href}
            variant="secondary"
            className="lx-focus-light"
          />
        </div>
        <StatsGrid className="absolute right-10 bottom-10 hidden w-[600px] min-[1200px]:grid" />
      </div>
      <StatsGrid className="mt-3 grid min-[1200px]:hidden" />
    </section>
  )
}

function StatsGrid({ className }: { className?: string }) {
  return (
    <ul aria-label={aboutBanner.statsLabel} className={cn("grid-cols-1 gap-3 min-[600px]:grid-cols-2", className)}>
      {aboutBanner.stats.map((stat) => (
        <li key={stat.label} className="flex">
          <StatCard stat={stat} className="w-full" />
        </li>
      ))}
    </ul>
  )
}
