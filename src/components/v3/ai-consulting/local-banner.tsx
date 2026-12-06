/**
 * “Local, on-site”: the home “Social proof” banner pattern — full-width photo (r40 / r20),
 * readability scrim, white statement + lead + button top-left, area pills bottom-left.
 */
import Image from "next/image"

import { aiLocal } from "@/content/v3/ai-consulting"

import { Button } from "../button"

export function LocalBanner() {
  return (
    <section aria-labelledby="lx-local-title" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="relative isolate flex min-h-[640px] flex-col justify-between gap-10 overflow-hidden rounded-lx-banner bg-lx-ink p-5 min-[1200px]:min-h-[810px] min-[1200px]:p-10">
        <Image
          src={aiLocal.image.src}
          alt={aiLocal.image.alt}
          fill
          sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)"
          className="-z-10 object-cover"
          data-placeholder={aiLocal.imagePlaceholder || undefined}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,rgb(5_5_5/0.7)_0%,rgb(5_5_5/0.35)_50%,rgb(5_5_5/0.15)_100%)]"
        />
        <div className="flex max-w-[760px] flex-col items-start gap-8">
          <div className="flex flex-col gap-4">
            <h2 id="lx-local-title" className="lx-h2 text-white">
              {aiLocal.title}
            </h2>
            <p className="lx-lead max-w-[600px] text-white">{aiLocal.body}</p>
          </div>
          <Button
            label={aiLocal.button.label}
            href={aiLocal.button.href}
            variant="secondary"
            className="lx-focus-light"
          />
        </div>
        <ul aria-label={aiLocal.areasLabel} className="flex flex-wrap gap-2 min-[1200px]:gap-3">
          {aiLocal.areas.map((area) => (
            <li
              key={area}
              className="lx-small rounded-lx-pill bg-lx-surface px-3 py-1.5 font-medium text-lx-text"
            >
              {area}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
