/**
 * Contact hero: 720px text column (H1, lead, buttons) beside the 600px form card.
 * Padding 180/40/160 desktop, 120/20/120 below (stacked). Load fade-up like home.
 */
import { contactHero } from "@/content/v3/contact"

import { Button } from "../button"
import { ContactForm } from "./contact-form"

export function ContactHero() {
  return (
    <section
      aria-labelledby="lx-contact-title"
      className="lx-container pt-[120px] pb-[120px] min-[1200px]:pt-[180px] min-[1200px]:pb-[160px]"
    >
      <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start">
        <div className="lx-appear flex flex-col items-start gap-10 min-[1200px]:w-[720px] min-[1200px]:shrink-0">
          <div className="flex max-w-[600px] flex-col gap-5">
            <h1 id="lx-contact-title" className="lx-display text-lx-text">
              {contactHero.title}
            </h1>
            <p className="lx-lead text-lx-muted">{contactHero.lead}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button label={contactHero.primary.label} href={contactHero.primary.href} variant="primary" />
            <Button label={contactHero.secondary.label} href={contactHero.secondary.href} variant="secondary" />
          </div>
        </div>
        <div className="lx-appear w-full [--lx-appear-delay:0.2s] min-[1200px]:ml-auto min-[1200px]:max-w-[600px]">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
