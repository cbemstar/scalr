/**
 * Local service page template (website design, local SEO, Google Ads, websites for tradies, email marketing).
 * Copy comes from src/content/v4/service-pages.ts and pictures from illustrations/services.tsx.
 * Order: header with call/book buttons, a wide picture, an
 * at-a-glance row, what's included, real results where there are any, practical advice, Karan's background, who it suits, how it works, related work, FAQs, then links to
 * the other service pages. The layout adds the shared contact block (#contact) and footer.
 */
import Image from "next/image"
import Link from "next/link"

import { siteConfig } from "@/config/site"
import { aboutPage } from "@/content/v4/about"
import { getProject } from "@/content/v4/projects"
import { servicePageCtas, servicePageNav, servicePages, type ServicePage as ServicePageData } from "@/content/v4/service-pages"
import { v4Contact } from "@/content/v4/site"

import { Accordion } from "./accordion"
import { Button } from "./button"
import { CheckCircle } from "./icons"
import { serviceArt } from "./illustrations/services"
import { PageHeader } from "./page-header"
import { ResultsFigures } from "./project/results-figures"
import { ProjectCard } from "./project-card"
import { Reveal } from "./reveal"
import { SectionIntro } from "./section-intro"
import { ServiceIcon } from "./service-icon"

function serviceJsonLd(page: ServicePageData) {
  const url = siteConfig.url
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}${page.path}#service`,
        name: page.header.title,
        serviceType: page.serviceType,
        description: page.meta.description,
        url: `${url}${page.path}`,
        provider: { "@id": `${url}/#organization` },
        areaServed: [
          { "@type": "City", name: "Christchurch" },
          { "@type": "AdministrativeArea", name: "Canterbury" },
          { "@type": "Country", name: "New Zealand" },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}${page.path}#faq`,
        mainEntity: page.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  }
}

export function ServicePage({ page }: { page: ServicePageData }) {
  const work = page.work.map(getProject).filter((p): p is NonNullable<typeof p> => Boolean(p))
  const art = serviceArt[page.slug]
  const portrait = aboutPage.founder.image
  const proof = page.proof ? getProject(page.proof.project) : undefined

  return (
    <>
      <script
        type="application/ld+json"
        // Static content from this repo only.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd(page)) }}
      />

      <PageHeader
        label={page.header.label}
        title={page.header.title}
        lead={page.header.lead}
        aside={<p className="sk-body max-w-[420px] text-sk-muted">{servicePageCtas.asideNote}</p>}
      >
        <div className="sk-rise flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
          <Button
            href={servicePageCtas.book.href}
            label={servicePageCtas.book.label}
            external
            className="w-full min-[480px]:w-fit"
          />
          <Button
            href={servicePageCtas.call.href}
            label={servicePageCtas.call.label}
            variant="light"
            className="w-full ring-1 ring-sk-ink/15 ring-inset min-[480px]:w-fit"
          />
        </div>
      </PageHeader>

      {/* Opening picture: two drawings on one panel, the second from tablet up */}
      <div aria-hidden="true" className="sk-container">
        <div className="sk-rise grid overflow-hidden rounded-sk-hero bg-[#ebebeb] min-[810px]:grid-cols-[640fr_480fr]">
          <art.Main className="block h-auto w-full" />
          <art.Side className="hidden h-auto w-full min-[810px]:block" />
        </div>
      </div>

      {/* At a glance */}
      <section aria-label="At a glance" className="sk-container pt-2.5">
        <dl className="grid gap-2.5 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-4">
          {page.glance.map((g) => (
            <Reveal key={g.label} className="flex flex-col gap-2 rounded-sk-card bg-sk-surface p-6">
              <dt className="sk-label text-sk-muted">{g.label}</dt>
              <dd className="sk-h6">{g.value}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* What's included */}
      <section aria-labelledby={`${page.slug}-included`} className="sk-container sk-section">
        <SectionIntro label={page.included.label} title={page.included.title} titleId={`${page.slug}-included`} />
        <ul className="mt-12 grid gap-2.5 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-3">
          {page.included.items.map((item) => (
            <Reveal as="li" key={item.title} className="flex flex-col gap-3 rounded-sk-card bg-sk-surface p-6">
              <ServiceIcon name={item.icon} />
              <h3 className="sk-h5">{item.title}</h3>
              <p className="sk-body text-sk-muted">{item.body}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Results, only where a client's own account backs them up */}
      {page.proof && proof?.results ? (
        <section aria-labelledby={`${page.slug}-results`} className="sk-container sk-section">
          <SectionIntro
            label="Results"
            title={page.proof.title}
            lead={proof.results.lead}
            titleId={`${page.slug}-results`}
          >
            <ResultsFigures results={proof.results} />
            <Button href={proof.href} label={page.proof.link} className="w-fit" />
          </SectionIntro>
        </section>
      ) : null}

      {/* Practical advice */}
      <section aria-labelledby={`${page.slug}-guide`} className="sk-container sk-section">
        <SectionIntro
          label={page.guide.label}
          title={page.guide.title}
          titleId={`${page.slug}-guide`}
          aside={
            <div className="min-[1200px]:flex-1">
              <art.Guide className="block h-auto w-full max-w-[480px] rounded-sk-large bg-[#ebebeb] min-[1200px]:sticky min-[1200px]:top-28" />
            </div>
          }
        >
          <ul className="mt-4 flex flex-col">
            {page.guide.items.map((item) => (
              <li key={item.title} className="flex flex-col gap-3 border-t border-sk-line py-8 last:pb-0">
                <h3 className="sk-h5">{item.title}</h3>
                {item.body.map((text) => (
                  <p key={text} className="sk-body-l max-w-[68ch] leading-[1.55] text-sk-muted">
                    {text}
                  </p>
                ))}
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

      {/* Karan's background in this kind of work */}
      <section aria-labelledby={`${page.slug}-experience`} className="sk-container sk-section">
        <SectionIntro
          label="Experience"
          title={page.experience.title}
          titleId={`${page.slug}-experience`}
          aside={
            <Image
              src={portrait.src}
              alt={portrait.alt}
              width={portrait.width}
              height={portrait.height}
              sizes="(min-width: 1200px) 320px, 240px"
              className="aspect-square w-[240px] rounded-sk-image object-cover min-[1200px]:w-[320px]"
            />
          }
        >
          {page.experience.body.map((text) => (
            <p key={text} className="sk-lead max-w-[845px]">
              {text}
            </p>
          ))}
          <Button href={servicePageCtas.about.href} label={servicePageCtas.about.label} className="mt-2 w-fit" />
        </SectionIntro>
      </section>

      {/* Who it suits */}
      <section aria-labelledby={`${page.slug}-fit`} className="sk-container sk-section">
        <SectionIntro label={page.fit.label} title={page.fit.title} titleId={`${page.slug}-fit`}>
          <ul className="flex flex-col gap-4">
            {page.fit.items.map((item) => (
              <li key={item} className="sk-body-l flex items-start gap-3">
                <CheckCircle className="mt-1 size-5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SectionIntro>
      </section>

      {/* How it works */}
      <section aria-labelledby={`${page.slug}-steps`} className="sk-container sk-section">
        <div className="sk-on-dark rounded-sk-hero bg-sk-ink px-4 py-12 text-sk-paper min-[810px]:px-8 min-[1200px]:px-12 min-[1200px]:py-[80px]">
          <SectionIntro label={page.steps.label} title={page.steps.title} titleId={`${page.slug}-steps`} />
          <ol className="mt-12 grid gap-2.5 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-4">
            {page.steps.items.map((step, i) => (
              <Reveal as="li" key={step.title} className="flex flex-col gap-3 rounded-sk-card bg-sk-dark-2 p-6">
                <p className="sk-label text-sk-muted-dark">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="sk-h5 text-sk-paper">{step.title}</h3>
                <p className="sk-body text-sk-paper/80">{step.body}</p>
              </Reveal>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
            <Button href={servicePageCtas.book.href} label={servicePageCtas.book.label} variant="light" external />
            <Button
              href={servicePageCtas.message.href}
              label={servicePageCtas.message.label}
              className="bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10"
            />
          </div>
        </div>
      </section>

      {/* Related work */}
      {work.length > 0 ? (
        <section aria-labelledby={`${page.slug}-work`} className="sk-container sk-section">
          <SectionIntro label="Work" title="Recent work" titleId={`${page.slug}-work`} />
          <ul className="mt-12 grid gap-2.5 min-[810px]:grid-cols-2 min-[1200px]:mt-16">
            {work.map((project) => (
              <li key={project.slug}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* FAQs */}
      <section aria-labelledby={`${page.slug}-faq`} className="sk-container sk-section">
        <SectionIntro
          label={page.faq.label}
          title={page.faq.title}
          titleId={`${page.slug}-faq`}
          aside={
            <p className="sk-body max-w-[360px] text-sk-muted">
              Something else? Email{" "}
              <a href={v4Contact.mailto} className="underline underline-offset-4">
                {v4Contact.email}
              </a>{" "}
              or call{" "}
              <a href={v4Contact.tel} className="underline underline-offset-4">
                {v4Contact.phone}
              </a>
              .
            </p>
          }
        >
          <Accordion items={page.faq.items} />
        </SectionIntro>
      </section>

      {/* Other services */}
      <nav aria-label="Other services" className="sk-container pb-12">
        <p className="sk-label text-sk-muted">Other services</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {page.related.map((slug) => (
            <li key={slug}>
              <Link
                href={servicePages[slug].path}
                className="sk-label inline-flex rounded-sk-pill bg-sk-surface px-4 py-3 transition-colors hover:bg-sk-surface-2"
              >
                {servicePageNav[slug]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
