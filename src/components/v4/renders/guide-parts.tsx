/**
 * Parts shared by the two render guides (/renders/cost and /renders/ai-accuracy): the by-line, a
 * list of titled points, and the questions section.
 */
import Image from "next/image"
import Link from "next/link"

import { v4Routes } from "@/content/v4/site"
import { cn } from "@/lib/utils"

import { Accordion } from "../accordion"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

/** Who wrote it and when it was last checked. */
export function GuideByline({ updated, updatedIso }: { updated: string; updatedIso: string }) {
  return (
    <p className="sk-body text-sk-muted">
      By{" "}
      <Link href={v4Routes.about} className="text-sk-ink underline underline-offset-4">
        Karan
      </Link>
      , who runs Scalr and sells renders. Checked <time dateTime={updatedIso}>{updated}</time>.
    </p>
  )
}

/** One wide sample render under the page header. `whole` shows the full 3:2 picture instead of a wide crop. */
export function GuidePicture({ src, alt, caption, whole = false }: { src: string; alt: string; caption: string; whole?: boolean }) {
  return (
    <figure className="sk-container">
      <div
        className={cn(
          "relative overflow-hidden rounded-sk-hero bg-sk-surface",
          whole ? "mx-auto aspect-[3/2] max-w-[1100px]" : "aspect-[16/9] min-[1200px]:aspect-[21/9]"
        )}
      >
        <Image src={src} alt={alt} fill priority sizes="(min-width: 1440px) 1408px, 100vw" className="object-cover" />
      </div>
      <figcaption className="sk-small mt-3 px-2 text-sk-muted">{caption}</figcaption>
    </figure>
  )
}

export type GuidePoint = { title: string; body: string; source?: { label: string; href: string } }

export function GuidePoints({ id, label, title, lead, items }: { id: string; label: string; title: string; lead?: string; items: readonly GuidePoint[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={label} title={title} lead={lead} titleId={`${id}-title`}>
        <ul className="mt-4 flex flex-col">
          {items.map((item) => (
            <li key={item.title} className="flex flex-col gap-3 border-t border-sk-line py-8 last:pb-0">
              <h3 className="sk-h5">{item.title}</h3>
              <p className="sk-body-l max-w-[68ch] leading-[1.55] text-sk-muted">{item.body}</p>
              {item.source ? (
                <p className="sk-small text-sk-muted">
                  Source:{" "}
                  <a
                    href={item.source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-1 underline-offset-4 hover:text-sk-ink"
                  >
                    {item.source.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </SectionIntro>
    </section>
  )
}

export function GuideFaq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <section aria-labelledby="guide-faq-title" className="sk-container sk-section">
      <SectionIntro label="FAQ" title="Quick answers" titleId="guide-faq-title">
        <Reveal>
          <Accordion items={items.map((i, n) => ({ id: `guide-q${n + 1}`, question: i.q, answer: i.a }))} />
        </Reveal>
      </SectionIntro>
    </section>
  )
}
