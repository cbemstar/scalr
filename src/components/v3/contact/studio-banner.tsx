/**
 * “Studio” banner: 1360×810 photo (r40; 720 tall r20 below 1200px), 20% overlay, scroll-linked
 * zoom (scale +0.000199/px capped at 1.5, y −0.04/px capped at −100 — reference §4.5).
 * Title top-left, service area bottom-right (no street address: Scalr is a sole trader).
 */
import Image from "next/image"

import { contactStudio } from "@/content/v3/contact"

import { ScrollZoom } from "../scroll-zoom"

export function StudioBanner() {
  return (
    <section aria-labelledby="lx-studio-title" className="lx-container">
      <div className="relative isolate h-[720px] overflow-hidden rounded-lx-banner bg-lx-ink min-[1200px]:h-[810px]">
        <ScrollZoom rate={0.000199} shift={0.04} maxScale={1.5} maxShift={100} className="-z-10">
          <Image
            src={contactStudio.image.src}
            alt={contactStudio.image.alt}
            fill
            sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)"
            className="object-cover"
            data-placeholder={contactStudio.imagePlaceholder || undefined}
          />
        </ScrollZoom>
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-lx-overlay" />
        <h2
          id="lx-studio-title"
          className="lx-h2 absolute top-5 right-5 left-5 text-white min-[1200px]:top-10 min-[1200px]:right-10 min-[1200px]:left-10"
        >
          {contactStudio.title}
        </h2>
        <p className="lx-quote-l absolute right-5 bottom-5 left-5 text-right text-white min-[1200px]:right-10 min-[1200px]:bottom-10">
          {contactStudio.lines.map((line, i) => (
            <span key={line} className="block">
              {line}
              {i < contactStudio.lines.length - 1 ? <span className="sr-only"> </span> : null}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
