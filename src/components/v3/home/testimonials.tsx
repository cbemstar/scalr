/**
 * Testimonials: centred header, then two rows at desktop —
 * [feature | card card] / [card card | feature]. Below 1200px: one column, the second feature
 * card hidden (as the reference).
 * Real LinkedIn recommendations (see src/content/shared/testimonials.ts).
 */
import { testimonialsSection } from "@/content/v3/home"
import { recommendationsSource, testimonials } from "@/content/v3/testimonials"
import { cn } from "@/lib/utils"

import { SectionHeading } from "../section-heading"
import { TestimonialCard } from "../testimonial-card"

export function Testimonials() {
  return (
    <section
      aria-labelledby="lx-testimonials-title"
      className="lx-container py-[100px] min-[1200px]:py-[200px]"
    >
      <div className="flex flex-col items-center gap-10 min-[1200px]:gap-[60px]">
        <SectionHeading id="lx-testimonials-title" header={testimonialsSection} />
        <ul className="grid w-full grid-cols-1 gap-3 min-[1200px]:grid-cols-4">
          {testimonials.map((t) => (
            <li
              key={t.id}
              className={cn(
                "flex flex-col",
                t.variant === "feature" && "min-[1200px]:col-span-2",
                t.desktopOnly && "hidden min-[1200px]:flex"
              )}
            >
              <TestimonialCard testimonial={t} />
            </li>
          ))}
        </ul>
        <p className="lx-small max-w-[560px] text-center text-lx-muted">{recommendationsSource}</p>
      </div>
    </section>
  )
}
