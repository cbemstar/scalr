/**
 * 5. Services (STORCK): dark panel (r32) with a giant dark-gradient title, then four cards that
 * stack as you scroll (CSS `position: sticky; top: 0` from tablet up — no JS, no transforms).
 * Each card: a floating Scalr mockup (y 0↔−30, 3.5s) left, H2 + body middle, mono pills right.
 */
import Image from "next/image"
import Link from "next/link"

import { services } from "@/content/v4/home"

import { GiantTitle } from "../giant-title"

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="sk-container sk-section scroll-mt-24">
      <div className="sk-on-dark rounded-sk-hero bg-sk-ink text-sk-paper">
        <div className="px-4 pt-12 min-[1200px]:pt-[80px]">
          <GiantTitle id="services-title" tone="dark" estimate={4.4}>
            {services.title}
          </GiantTitle>
        </div>
        <ol className="relative">
          {services.items.map((s, i) => (
            <li
              key={s.id}
              aria-labelledby={`service-${s.id}`}
              className="rounded-sk-hero bg-sk-ink min-[810px]:sticky min-[810px]:top-0"
              style={{ zIndex: i + 1 }}
            >
              <article className="grid items-center gap-8 px-4 py-12 min-[810px]:min-h-[560px] min-[810px]:grid-cols-[minmax(0,300px)_minmax(0,1fr)] min-[810px]:gap-x-10 min-[810px]:px-8 min-[810px]:py-[80px] min-[1200px]:min-h-[680px] min-[1200px]:grid-cols-[399px_minmax(0,1fr)_minmax(0,380px)] min-[1200px]:gap-x-14 min-[1200px]:px-4 min-[1200px]:py-[80px]">
                <div className="sk-float mx-auto w-full max-w-[399px]" style={{ animationDelay: `${-i * 0.9}s` }}>
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    width={s.image.width}
                    height={s.image.height}
                    sizes="(min-width: 1200px) 399px, (min-width: 810px) 300px, 100vw"
                    className="h-auto w-full rounded-sk-large shadow-[0_0_17px_rgb(255_255_255/0.2)]"
                  />
                </div>
                <div className="flex flex-col gap-4">
                  <p className="sk-label text-sk-muted-dark">
                    {String(i + 1).padStart(2, "0")} / {String(services.items.length).padStart(2, "0")}
                  </p>
                  <h3 id={`service-${s.id}`} className="sk-h2 text-sk-paper">
                    {s.title}
                  </h3>
                  <p className="sk-body-l max-w-[520px] text-sk-paper/90">{s.body}</p>
                  {s.steps ? (
                    <ol aria-label="How AI consulting runs" className="sk-label mt-2 flex flex-wrap items-center gap-2 text-sk-muted-dark">
                      {s.steps.map((step, j) => (
                        <li key={step} className="flex items-center gap-2">
                          {j > 0 ? <span aria-hidden="true">→</span> : null}
                          <span className="text-sk-paper">{step}</span>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                  {"link" in s && s.link ? (
                    <Link
                      href={s.link.href}
                      className="sk-label mt-2 w-fit text-sk-paper underline decoration-1 underline-offset-4 transition-colors hover:text-sk-muted-dark"
                    >
                      {s.link.label} →
                    </Link>
                  ) : null}
                </div>
                <ul aria-label={`${s.title} includes`} className="flex flex-wrap gap-2 min-[810px]:col-start-2 min-[1200px]:col-start-auto">
                  {s.tags.map((t) => (
                    <li key={t} className="sk-label rounded-sk-pill bg-white px-4 py-3 text-sk-ink">
                      {t}
                    </li>
                  ))}
                  <li className="sk-label rounded-sk-pill bg-sk-dark-2 px-4 py-3 text-sk-paper">{s.note}</li>
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
