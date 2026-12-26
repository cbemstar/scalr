/**
 * Shared contact block (STORCK CTA) — on every v4 page above the footer. Dark card (r24,
 * padding 40, gap 128) over a desaturated, scroll-settling background image and grain. Left:
 * wordmark, heading, lead and four points. Right: the contact form card.
 */
import Link from "next/link"

import { contactBlock } from "@/content/v4/site"

import { ContactForm } from "./contact-form"
import { ContactLead } from "./contact-lead"
import { ArrowRight, pointIcons } from "./icons"
import { Wordmark } from "./logo"
import { ParallaxImage } from "./parallax-image"
import { Reveal } from "./reveal"

export function ContactBlock({ id = "contact" }: { id?: string }) {
  const c = contactBlock
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="sk-container sk-section">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-large bg-sk-ink text-white">
        <ParallaxImage
          src={c.background.src}
          alt=""
          sizes="100vw"
          frameClassName="absolute inset-0 -z-10 opacity-[0.16]"
          className="saturate-0"
          from={{ scale: 1.2 }}
        />
        <div aria-hidden="true" className="sk-noise pointer-events-none absolute inset-0 -z-10 opacity-40" />
        <div className="grid gap-12 p-4 min-[810px]:p-10 min-[1200px]:grid-cols-[1fr_558px] min-[1200px]:gap-32">
          <div className="flex flex-col gap-8 px-2 pt-4 min-[810px]:px-0 min-[810px]:pt-0">
            <Wordmark className="text-[34px]" />
            <div className="flex flex-col gap-4">
              <Reveal>
                <h2 id={`${id}-title`} className="sk-h1 max-w-[560px]">
                  {c.heading}
                </h2>
              </Reveal>
              <Reveal delay={0.3}>
                <p className="sk-body-l max-w-[520px] text-sk-paper">
                  <ContactLead />
                </p>
              </Reveal>
              <Reveal delay={0.4}>
                <Link
                  href={c.start.href}
                  className="group inline-flex w-fit max-w-full items-center gap-3 rounded-sk-pill bg-white px-5 py-3 text-sk-ink transition-colors hover:bg-sk-surface-2"
                >
                  <span className="flex flex-col leading-[1.3]">
                    <span className="text-[17px] font-semibold text-balance">{c.start.label}</span>
                    <span className="sk-small text-balance text-sk-muted">{c.start.note}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1">
                    <ArrowRight className="size-4" />
                  </span>
                </Link>
              </Reveal>
            </div>
            <ul className="mt-auto flex flex-col gap-4 pt-6">
              {c.points.map((p) => {
                const Icon = pointIcons[p.icon as keyof typeof pointIcons]
                return (
                  <li key={p.label} className="sk-body-l flex items-center gap-3">
                    <Icon className="size-6" />
                    {p.label}
                  </li>
                )
              })}
            </ul>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
