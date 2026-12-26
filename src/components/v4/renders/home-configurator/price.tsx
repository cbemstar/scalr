/** What it costs: the monthly price for up to five live homes, and making each home. */
import { homeConfigurator } from "@/content/v4/home-configurator"

import { Button } from "../../button"
import { CheckCircle } from "../../icons"
import { SectionIntro } from "../../section-intro"

const c = homeConfigurator.price

export function ConfiguratorPrice() {
  return (
    <section id="price" aria-labelledby="price-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} titleId="price-title" />
      <div className="mt-12 grid gap-4 min-[1000px]:grid-cols-[1.2fr_1fr] min-[1200px]:mt-16 min-[1200px]:gap-6">
        <article aria-labelledby="price-monthly" className="sk-on-dark flex flex-col gap-6 rounded-sk-large bg-sk-ink p-6 text-sk-paper min-[810px]:p-10">
          <h3 id="price-monthly" className="sk-h4">
            {c.monthly.name}
          </h3>
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="sk-h1">{c.monthly.price}</span>
            <span className="sk-lead">{c.monthly.unit}</span>
          </p>
          <ul className="mb-4 flex flex-col gap-4">
            {c.monthly.features.map((f) => (
              <li key={f} className="sk-body-l flex items-start gap-3">
                <CheckCircle className="mt-0.5 size-5 shrink-0 text-sk-note" />
                {f}
              </li>
            ))}
          </ul>
          <Button href="#contact" label={c.monthly.cta} variant="light" className="mt-auto w-full min-[480px]:w-fit" />
        </article>
        <article aria-labelledby="price-making" className="flex flex-col gap-6 rounded-sk-large bg-sk-surface p-6 min-[810px]:p-10">
          <h3 id="price-making" className="sk-h4">
            {c.making.name}
          </h3>
          <p className="flex flex-col gap-1">
            <span className="sk-h3">{c.making.price}</span>
            <span className="sk-lead">{c.making.unit}</span>
          </p>
          <p className="sk-body-l text-sk-muted">{c.making.body}</p>
          <p className="sk-body-l mt-auto border-t border-sk-line pt-6">{c.making.sum}</p>
        </article>
      </div>
      <p className="sk-body mt-6 max-w-[80ch] px-2 text-sk-muted">{c.note}</p>
    </section>
  )
}
