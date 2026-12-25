/**
 * LinkedIn trust card — Karan's photo, name, two plain facts (years, recommendations), where
 * he works from, and a button to his LinkedIn profile (new tab, announced to screen readers).
 * Used on home (under the testimonials), /v4/about and /v4/monthly-support. No follower counts,
 * ratings or badges: only facts that can be checked on the profile itself.
 *
 * `layout="wide"`: photo + text + button in a row from 1200px (full-width bands).
 * `layout="stack"`: always stacked (narrow columns). `tone` picks white or ink.
 *
 * Also exports `RecommendationsNote`: the testimonial source line + a “Read them on LinkedIn”
 * link, for under quotes.
 */
import Image from "next/image"

import { recommendationsSource } from "@/content/shared/testimonials"
import { linkedinCard as c } from "@/content/v4/site"
import { cn } from "@/lib/utils"

import { Button } from "./button"
import { ArrowRight, CheckCircle, LinkedIn } from "./icons"

type Props = {
  layout?: "wide" | "stack"
  tone?: "light" | "dark"
  className?: string
  /** Heading level for the name (defaults to a paragraph, so it never breaks the outline). */
  as?: "h2" | "h3" | "p"
  /** Show Karan's photo (home and monthly support). Off where the page already shows it. */
  photo?: boolean
}

export function LinkedInCard({ layout = "wide", tone = "light", className, as: Name = "p", photo = true }: Props) {
  const dark = tone === "dark"
  const wide = layout === "wide"
  return (
    <div
      className={cn(
        "relative flex flex-col gap-6 overflow-hidden rounded-sk-large p-6 min-[810px]:p-8",
        dark ? "sk-on-dark bg-sk-ink text-sk-paper ring-1 ring-white/10 ring-inset" : "bg-sk-surface text-sk-ink",
        wide && "min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:gap-8",
        className
      )}
    >
      <div className={cn("flex items-center gap-4", wide && "min-[1200px]:flex-1 min-[1200px]:gap-6")}>
        {photo ? (
          <div className="relative shrink-0">
            <Image
              src={c.image.src}
              alt={c.image.alt}
              width={c.image.width}
              height={c.image.height}
              sizes="96px"
              className={cn("size-[72px] rounded-full object-cover min-[810px]:size-[88px]", dark ? "ring-2 ring-white/20" : "ring-1 ring-sk-line")}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full bg-[#0a66c2] text-white ring-2",
                dark ? "ring-sk-ink" : "ring-sk-surface"
              )}
            >
              <LinkedIn className="size-3.5" />
            </span>
          </div>
        ) : (
          <span
            aria-hidden="true"
            className="flex size-[56px] shrink-0 items-center justify-center rounded-sk-pill bg-[#0a66c2] text-white min-[810px]:size-[64px]"
          >
            <LinkedIn className="size-6" />
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <p className={cn("sk-label leading-[1.35]", dark ? "text-sk-note" : "text-sk-muted")}>{c.eyebrow}</p>
          <Name className="sk-h5">{c.name}</Name>
          <p className={cn("sk-small", dark ? "text-sk-paper/75" : "text-sk-muted")}>{c.location}</p>
        </div>
      </div>

      <ul className={cn("flex flex-col gap-2", wide && "min-[1200px]:shrink-0")}>
        {c.facts.map((f) => (
          <li key={f} className="sk-body flex items-center gap-2.5">
            <CheckCircle className={cn("size-4 shrink-0", dark && "text-sk-note")} />
            {f}
          </li>
        ))}
      </ul>

      <Button
        href={c.cta.href}
        external
        label={c.cta.label}
        variant={dark ? "light" : "dark"}
        className={cn("w-full", wide ? "min-[810px]:w-fit min-[810px]:shrink-0" : "min-[480px]:w-fit")}
      />
    </div>
  )
}

export function RecommendationsNote({ className }: { className?: string }) {
  return (
    <p className={cn("sk-small text-sk-muted", className)}>
      {recommendationsSource}{" "}
      <a
        href={c.readLink.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group -my-2 inline-flex items-center gap-1 py-2 text-sk-ink underline decoration-1 underline-offset-4 hover:text-sk-muted"
      >
        {c.readLink.label}
        <ArrowRight className="size-3.5 -rotate-45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </p>
  )
}
