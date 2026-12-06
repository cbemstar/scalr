/**
 * About hero: full-height rounded photo (88/12/12 padding desktop, 70/12/12 below), 20% overlay,
 * scroll-linked zoom (scale +0.000236/px, y −0.0472/px, unbounded — reference §4.5).
 * White H1 top-left; floating “video” card bottom-right (400px desktop, full width below).
 * The template's YouTube embed is replaced by a non-playing poster until Scalr has a video.
 */
import Image from "next/image"

import { aboutHero } from "@/content/v3/about"

import { ScrollZoom } from "../scroll-zoom"

export function AboutHero() {
  const { video } = aboutHero
  return (
    <section
      aria-labelledby="lx-about-hero-title"
      className="flex h-svh min-h-[640px] flex-col px-3 pt-[70px] pb-3 min-[1200px]:min-h-[760px] min-[1200px]:pt-[88px]"
    >
      <div className="relative isolate flex-1 overflow-hidden rounded-lx-banner bg-lx-ink">
        <ScrollZoom rate={0.000236} shift={0.0472} className="-z-10">
          <Image
            src={aboutHero.image.src}
            alt={aboutHero.image.alt}
            fill
            preload
            sizes="calc(100vw - 24px)"
            className="object-cover"
            data-placeholder={aboutHero.imagePlaceholder || undefined}
          />
        </ScrollZoom>
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-lx-overlay" />

        <h1
          id="lx-about-hero-title"
          className="lx-display lx-appear absolute top-5 right-5 left-5 max-w-[900px] text-white min-[1200px]:top-10 min-[1200px]:right-auto min-[1200px]:left-10"
        >
          {aboutHero.title}
        </h1>

        <figure
          data-placeholder={video.placeholder || undefined}
          className="lx-appear absolute right-5 bottom-5 left-5 flex flex-col gap-3 rounded-lx-panel bg-lx-surface p-3 backdrop-blur-[10px] [--lx-appear-delay:0.2s] min-[1200px]:right-10 min-[1200px]:bottom-10 min-[1200px]:left-auto min-[1200px]:w-[400px]"
        >
          <figcaption className="lx-small text-lx-text">{video.caption}</figcaption>
          {/* TODO: swap this still for the real walkthrough video (lite embed) once recorded. */}
          <div className="relative aspect-[376/213] overflow-hidden rounded-lx-thumb bg-lx-ink">
            <Image
              src={video.poster.src}
              alt={video.poster.alt}
              fill
              sizes="(min-width: 1200px) 376px, calc(100vw - 72px)"
              className="object-cover"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-lx-overlay" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-12 w-[68px] items-center justify-center rounded-[14px] bg-lx-button text-white shadow-[var(--lx-shadow-tag)]"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
                  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                </svg>
              </span>
              <span className="lx-small rounded-lx-pill bg-lx-surface px-3 py-1 font-medium text-lx-text">
                {video.status}
              </span>
            </span>
          </div>
        </figure>
      </div>
    </section>
  )
}
