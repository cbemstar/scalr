/**
 * /nz-small-business-statistics — sourced statistics on NZ small businesses online. Content and
 * sources live in src/content/v4/nz-stats.ts; the fact-check is in
 * docs/seo/fact-checks/nz-small-business-statistics.md.
 */
import type { Metadata } from "next"
import Link from "next/link"

import { JsonLd } from "@/components/seo/json-ld"
import { BracketLabel } from "@/components/v4/section-intro"
import { StatChart } from "@/components/v4/stats/charts"
import { HeroIllustration, sectionIllustrations } from "@/components/v4/stats/illustrations"
import { siteConfig } from "@/config/site"
import {
  nzStatsPage,
  nzStatsRoute,
  PUBLISHED_ISO,
  statGaps,
  statSections,
  statSources,
  UPDATED,
  UPDATED_ISO,
  type StatSource,
} from "@/content/v4/nz-stats"
import { v4Contact, v4Routes } from "@/content/v4/site"

export const metadata: Metadata = {
  title: { absolute: `${nzStatsPage.meta.title} | Scalr` },
  description: nzStatsPage.meta.description,
  alternates: { canonical: nzStatsRoute },
  openGraph: {
    title: nzStatsPage.meta.title,
    description: nzStatsPage.meta.description,
    url: nzStatsRoute,
    type: "article",
  },
}

const sourceById = new Map(statSources.map((s) => [s.id, s]))
const abs = (path: string) => `${siteConfig.url}${path}`
const statCount = statSections.reduce((n, s) => n + s.stats.length, 0)
const chartCount = statSections.reduce((n, s) => n + (s.charts?.length ?? 0), 0)

/** Four headline figures for the dark strip under the title (each also appears in its section). */
const headline = [
  { figure: "97.2%", text: "of NZ enterprises are small businesses.", sourceLabel: "MBIE, Stats NZ data" },
  { figure: "47%", text: "of NZ businesses don't have a website.", sourceLabel: "InternetNZ, 2025" },
  { figure: "52%", text: "of businesses with 6+ staff use AI.", sourceLabel: "MBIE and Stats NZ, 2026" },
  { figure: "Almost 1 in 4", text: "retail dollars is now spent online.", sourceLabel: "NZ Post, 2026" },
]

function jsonLd() {
  const url = abs(nzStatsRoute)
  const org = { "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: "Scalr", url: siteConfig.url }
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: nzStatsPage.h1,
      description: nzStatsPage.meta.description,
      datePublished: PUBLISHED_ISO,
      dateModified: UPDATED_ISO,
      inLanguage: "en-NZ",
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: { "@type": "Person", name: "Karan", jobTitle: "Founder", worksFor: { "@id": org["@id"] }, url: abs(v4Routes.about) },
      publisher: org,
      about: ["Small business in New Zealand", "Digital marketing", "Websites", "Artificial intelligence"],
      citation: statSources.map((s) => ({
        "@type": "CreativeWork",
        name: s.title,
        url: s.url,
        publisher: { "@type": "Organization", name: s.publisher },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs(v4Routes.home) },
        { "@type": "ListItem", position: 2, name: nzStatsPage.label, item: url },
      ],
    },
  ]
}

function SectionArt({ id }: { id: string }) {
  const Art = sectionIllustrations[id as keyof typeof sectionIllustrations]
  return Art ? <Art className="hidden w-[180px] shrink-0 min-[810px]:block" /> : null
}

function SourceLink({ source }: { source: StatSource }) {
  return (
    <a href={source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-sk-ink">
      {source.publisher}, {source.published}
    </a>
  )
}

export default function NzSmallBusinessStatisticsPage() {
  return (
    <>
      {jsonLd().map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <div className="sk-container pt-[124px] pb-24 min-[810px]:pt-[150px]">
        <header className="grid items-center gap-10 min-[1200px]:grid-cols-[minmax(0,1fr)_420px]">
          <div className="flex flex-col gap-6">
            <BracketLabel>{nzStatsPage.label}</BracketLabel>
            <h1 className="sk-h1">{nzStatsPage.h1}</h1>
            <p className="sk-lead text-sk-muted">{nzStatsPage.lead}</p>
            <p className="sk-small text-sk-muted">
              {statCount} statistics and {chartCount} charts from {statSources.length} sources. Last updated{" "}
              <time dateTime={UPDATED_ISO}>{UPDATED}</time>. By{" "}
              <Link href={v4Routes.about} className="underline underline-offset-2">
                Karan, Scalr
              </Link>
              .
            </p>
          </div>
          <HeroIllustration className="hidden w-full min-[810px]:block" />
        </header>

        <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-4" aria-label="Headline figures">
          {headline.map((h) => (
            <li key={h.figure} className="flex flex-col gap-2 rounded-sk-large bg-sk-ink p-6 text-sk-paper">
              <p className="sk-stat">{h.figure}</p>
              <p className="sk-body text-sk-paper">{h.text}</p>
              <p className="sk-small mt-auto pt-2 text-sk-muted-dark">{h.sourceLabel}</p>
            </li>
          ))}
        </ul>

        <nav aria-label="On this page" className="mt-10 max-w-[880px] rounded-sk-panel bg-sk-surface p-6">
          <p className="sk-label">On this page</p>
          <ul className="sk-body mt-4 grid gap-2 min-[810px]:grid-cols-2">
            {statSections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="underline underline-offset-2">
                  {s.title}
                </a>
              </li>
            ))}
            <li>
              <a href="#gaps" className="underline underline-offset-2">
                What we couldn&rsquo;t find
              </a>
            </li>
            <li>
              <a href="#sources" className="underline underline-offset-2">
                Sources and how to cite
              </a>
            </li>
          </ul>
        </nav>

        {statSections.map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="mt-16 scroll-mt-28">
            <div className="flex items-center justify-between gap-8">
              <div className="flex max-w-[880px] flex-col gap-3">
                <h2 id={`${section.id}-title`} className="sk-h3">
                  {section.title}
                </h2>
                <p className="sk-body-l text-sk-muted">{section.intro}</p>
              </div>
              <SectionArt id={section.id} />
            </div>
            {section.charts?.length ? (
              <div className="mt-8 grid items-start gap-4 min-[1200px]:grid-cols-2">
                {section.charts.map((c) => (
                  <StatChart key={c.id} spec={c} source={sourceById.get(c.source)} />
                ))}
              </div>
            ) : null}
            <h3 className="sk-label mt-10 text-sk-muted">Key figures</h3>
            <ul className="mt-4 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-3">
              {section.stats.map((stat) => {
                const source = sourceById.get(stat.source)
                return (
                  <li key={stat.figure + stat.text} className="flex flex-col gap-3 rounded-sk-panel bg-sk-surface p-6">
                    <p className={stat.figure.length > 9 ? "sk-h4" : "sk-stat"}>{stat.figure}</p>
                    <p className="sk-body text-sk-ink">{stat.text}</p>
                    {source ? (
                      <p className="sk-small mt-auto pt-2 text-sk-muted">
                        Source: <SourceLink source={source} />
                      </p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
            {section.note ? <p className="sk-small mt-4 max-w-[880px] text-sk-muted">{section.note}</p> : null}
          </section>
        ))}

        <section id="gaps" aria-labelledby="gaps-title" className="mt-16 max-w-[880px] scroll-mt-28">
          <h2 id="gaps-title" className="sk-h3">
            What we couldn&rsquo;t find
          </h2>
          <p className="sk-body-l mt-3 text-sk-muted">
            We looked for reliable New Zealand figures on these and didn&rsquo;t find any we&rsquo;d stand behind:
          </p>
          <ul className="sk-body mt-4 flex list-disc flex-col gap-2 pl-5 text-sk-ink">
            {statGaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>

        <section id="sources" aria-labelledby="sources-title" className="mt-16 max-w-[880px] scroll-mt-28">
          <h2 id="sources-title" className="sk-h3">
            Sources and how to cite
          </h2>
          <div className="mt-6 rounded-sk-panel bg-sk-surface p-6">
            <h3 className="sk-h6">How to cite this page</h3>
            <p className="sk-body mt-2 text-sk-ink">{nzStatsPage.howToCite}</p>
            <p className="sk-small mt-3 text-sk-muted">
              Scalr (2026). <em>{nzStatsPage.h1}</em>. Updated {UPDATED}. {abs(nzStatsRoute).replace(/^https?:\/\//, "")}
            </p>
          </div>
          <ol className="mt-6 flex flex-col gap-4">
            {statSources.map((s) => (
              <li key={s.id} className="rounded-sk-panel bg-sk-surface p-6">
                <p className="sk-body text-sk-ink">
                  <a href={s.url} target="_blank" rel="noopener" className="underline underline-offset-2">
                    {s.title}
                  </a>
                </p>
                <p className="sk-small mt-1 text-sk-muted">
                  {s.publisher}. Published {s.published}. {s.grade}.
                </p>
                <p className="sk-small mt-2 text-sk-muted">{s.method}</p>
              </li>
            ))}
          </ol>
          <p className="sk-small mt-8 text-sk-muted">
            {nzStatsPage.method.replace("karan@scalr.co.nz.", "")}
            <a href={v4Contact.mailto} className="underline underline-offset-2">
              {v4Contact.email}
            </a>
            .
          </p>
        </section>
      </div>
    </>
  )
}
