/**
 * Home: existing (non-AI) strengths, after the services panel and its promo band. STORCK
 * 2-column intro, then six white cards (3 cols desktop, 2 tablet, 1 phone): mono number, title,
 * body and the proof bullets from LinkedIn. Under them, the brands worked on as a quiet wrapped
 * text list (no logos) with its note, and a link out to the full LinkedIn history.
 * All copy from src/content/v4/strengths.ts. Anchor: /v4#strengths.
 */
import { brandsWorkedOn, linkedinCta, strengths, strengthsSection } from "@/content/v4/strengths"

import { Button } from "../button"
import { CheckCircle } from "../icons"
import { Reveal } from "../reveal"
import { BracketLabel, SectionIntro } from "../section-intro"

export function Strengths() {
  return (
    <section id="strengths" aria-labelledby="strengths-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro
        label={strengthsSection.label}
        title={strengthsSection.title}
        lead={strengthsSection.lead}
        titleId="strengths-title"
      />

      <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-3 min-[1200px]:gap-6">
        {strengths.map((s, i) => (
          <Reveal as="li" key={s.id} delay={0.1 + (i % 3) * 0.08} className="flex">
            <article
              aria-labelledby={`strength-${s.id}`}
              className="flex w-full flex-col gap-4 rounded-sk-card bg-sk-surface p-6 min-[810px]:p-8"
            >
              <p aria-hidden="true" className="sk-label text-sk-muted">
                {String(i + 1).padStart(2, "0")} / {String(strengths.length).padStart(2, "0")}
              </p>
              <h3 id={`strength-${s.id}`} className="sk-h5">
                {s.title}
              </h3>
              <p className="sk-body text-sk-muted">{s.body}</p>
              <ul className="mt-auto flex flex-col gap-2.5 border-t border-sk-line pt-4" aria-label={`${s.title}: examples`}>
                {s.proof.map((p) => (
                  <li key={p} className="sk-small flex gap-2.5">
                    <CheckCircle className="mt-[0.2em] size-4 shrink-0 text-sk-muted" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-12 border-t border-sk-line pt-8 min-[1200px]:mt-16 min-[1200px]:grid min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16">
        <div className="flex flex-col gap-3">
          <h3 id="brands-title">
            <BracketLabel as="span" className="text-sk-muted">
              {brandsWorkedOn.label}
            </BracketLabel>
          </h3>
          <p className="sk-small max-w-[420px] text-sk-muted">{brandsWorkedOn.note}</p>
        </div>
        <div className="mt-6 flex flex-col gap-8 min-[1200px]:mt-0">
          <ul
            aria-labelledby="brands-title"
            className="flex flex-wrap gap-x-3 gap-y-2 text-[22px] leading-[1.35] font-semibold tracking-[-0.02em] text-sk-muted min-[810px]:text-[26px]"
          >
            {brandsWorkedOn.names.map((name, i) => (
              <li key={name} className="flex items-baseline gap-3">
                <span>{name}</span>
                {i < brandsWorkedOn.names.length - 1 ? (
                  <span aria-hidden="true" className="text-sk-line">
                    /
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <Button href={linkedinCta.href} external label={linkedinCta.label} variant="dark" />
        </div>
      </Reveal>
    </section>
  )
}
