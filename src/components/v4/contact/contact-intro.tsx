/**
 * Contact 1. Intro (STORCK `[ GET IN TOUCH ]`): the h1 revealed word by word in the 845px
 * column; bottom-left “Prefer email?” with the address at 28/600 (STORCK “Work for us?”).
 */
import { contactPage } from "@/content/v4/contact"

import { PageHeader } from "../page-header"
import { Reveal, WordReveal } from "../reveal"

export function ContactIntro() {
  const c = contactPage
  return (
    <PageHeader
      label={c.intro.label}
      heading={<WordReveal text={c.intro.title} className="sk-h1 sk-indent" />}
      aside={
        <Reveal fade delay={0.5} className="flex flex-col gap-1">
          <p className="sk-body">{c.email.eyebrow}</p>
          <a
            href={c.email.href}
            className="w-fit text-[clamp(22px,1.2rem+0.6vw,28px)] leading-[1.3] font-semibold tracking-[-0.01em] decoration-1 underline-offset-4 transition-colors hover:text-sk-muted hover:underline"
          >
            {c.email.label}
          </a>
        </Reveal>
      }
    />
  )
}
