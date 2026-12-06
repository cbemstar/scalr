/**
 * Contact 2. Panel (STORCK giant “Let's Talk” over a white card r24: “Book an intro call” + phone
 * and social proof on the left, the form on the right). Left: phone, location, reply time, NZBN
 * and LinkedIn. Right: the shared ContactForm (its “What do you need help with?” select replaces
 * STORCK's budget field — no budget or pricing).
 */
import { contactPage } from "@/content/v4/contact"

import { ContactForm } from "../contact-form"
import { GiantTitle } from "../giant-title"
import { ArrowRight, LinkedIn } from "../icons"
import { Reveal } from "../reveal"

const extLink =
  "sk-body group inline-flex min-h-11 w-fit items-center gap-2 underline decoration-sk-line decoration-1 underline-offset-4 transition-colors hover:decoration-sk-ink"

export function ContactPanel() {
  const p = contactPage.panel
  return (
    <section aria-label="Contact form and details" className="sk-container pb-[var(--sk-section-y)]">
      <GiantTitle as="p" decorative estimate={4.9}>
        {contactPage.giant}
      </GiantTitle>
      <Reveal className="relative">
        <div className="grid gap-10 rounded-sk-large bg-sk-surface p-4 min-[810px]:p-8 min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,718px)] min-[1200px]:gap-16 min-[1200px]:p-10">
          <div className="flex flex-col gap-10 px-2 pt-4 min-[810px]:px-0 min-[810px]:pt-0">
            <div className="flex flex-col gap-1">
              <p className="sk-body">{p.eyebrow}</p>
              <a
                href={p.phone.href}
                className="w-fit text-[25px] leading-[1.4] font-semibold tracking-[-0.01em] decoration-1 underline-offset-4 transition-colors hover:text-sk-muted hover:underline"
              >
                {p.phone.label}
              </a>
            </div>
            <dl className="flex flex-col gap-4">
              {p.details.map((d) => (
                <div key={d.label} className="flex flex-col gap-0.5">
                  <dt className="sk-small text-sk-muted">{d.label}</dt>
                  <dd className="sk-body-l">{d.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-wrap gap-x-6 gap-y-1">
              <a href={p.nzbn.href} target="_blank" rel="noopener noreferrer" className={extLink}>
                {p.nzbn.label}
                <ArrowRight className="size-3.5 -rotate-45 transition-transform group-hover:translate-x-0.5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={p.linkedin.href} target="_blank" rel="noopener noreferrer" className={extLink}>
                <LinkedIn className="size-4" />
                {p.linkedin.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
          <div>
            <ContactForm
              title={contactPage.formTitle}
              headingLevel={2}
              className="rounded-none bg-transparent p-2 min-[810px]:p-0"
            />
          </div>
        </div>
      </Reveal>
    </section>
  )
}
