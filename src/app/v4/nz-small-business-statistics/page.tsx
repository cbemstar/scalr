/**
 * /nz-small-business-statistics — sourced statistics on NZ small businesses online. Content and
 * sources live in src/content/v4/nz-stats.ts; the fact-check is in
 * docs/seo/fact-checks/nz-small-business-statistics.md.
 */
import type { Metadata } from "next"

import { JsonLd } from "@/components/seo/json-ld"
import { Flag, Key, Paperclip, Target, TrendingUp } from "@/components/v4/icons"
import { PageHeader } from "@/components/v4/page-header"
import { Reveal } from "@/components/v4/reveal"
import { BracketLabel, SectionIntro } from "@/components/v4/section-intro"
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
  statUpdates,
  UPDATED,
  UPDATED_ISO,
  type StatSource,
} from "@/content/v4/nz-stats"
import { v4Contact, v4Routes } from "@/content/v4/site"
import { cn } from "@/lib/utils"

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
  { figure: "97.2%", text: "of NZ enterprises are small businesses", sourceLabel: "MBIE / Stats NZ, 2025", source: "mbie-factsheet" },
  { figure: "47%", text: "of NZ businesses don't have a website", sourceLabel: "InternetNZ, 2025", source: "internetnz-release" },
  { figure: "52%", text: "of businesses with 6+ staff now use AI", sourceLabel: "MBIE / Stats NZ, 2026", source: "sobo-ai" },
  { figure: "1 in 4", text: "Almost one in four retail dollars is now spent online", sourceLabel: "NZ Post, 2026", source: "nzpost" },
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

const shortNames: Record<string, string> = {
  landscape: "Businesses",
  websites: "Websites",
  marketing: "Marketing",
  ai: "AI",
  shopping: "Online shopping",
  security: "Security",
}

const noteIcons = [Flag, Target, Key, TrendingUp]

/** Sticky-note headline figures, the same card as the home page's sourced stats. */
function HeadlineNotes() {
  return (
    <ul aria-label="Headline figures" className="grid gap-6 min-[810px]:grid-cols-2 min-[810px]:gap-4 min-[1200px]:grid-cols-4 min-[1200px]:gap-6">
      {headline.map((h, i) => {
        const Icon = noteIcons[i % noteIcons.length]
        const source = sourceById.get(h.source)
        return (
          <Reveal as="li" key={h.figure} delay={0.15 + i * 0.08}>
            <figure
              className={cn(
                "relative flex h-full min-h-[250px] flex-col rounded-sk-card bg-sk-note text-sk-ink",
                i % 2 === 1 && "min-[1200px]:-rotate-2"
              )}
            >
              <div className="flex h-14 items-center justify-between rounded-t-sk-card bg-sk-note-band px-6">
                <Icon className="size-5" />
                <Paperclip className="-mt-3 h-11 w-5 self-start" />
              </div>
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-5 text-center">
                <p className="sk-stat">{h.figure}</p>
                <figcaption className="sk-hand text-[21px] leading-[1.35]">{h.text}</figcaption>
              </div>
              {source ? (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener"
                  className="sk-small flex min-h-11 items-center justify-center px-4 pb-3 text-center text-sk-ink/75 underline decoration-1 underline-offset-4 hover:text-sk-ink"
                >
                  Source: {h.sourceLabel}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </figure>
          </Reveal>
        )
      })}
    </ul>
  )
}

function SourceLink({ source }: { source: StatSource }) {
  return (
    <a href={source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-sk-ink">
      {source.publisher}, {source.published}
    </a>
  )
}

export default function NzSmallBusinessStatisticsPage() {
  const total = String(statSections.length).padStart(2, "0")
  return (
    <>
      {jsonLd().map((node, i) => (
        <JsonLd key={i} data={node} />
      ))}
      <PageHeader
        label={nzStatsPage.label}
        title={nzStatsPage.h1}
        lead={nzStatsPage.lead}
        aside={<HeroIllustration className="hidden w-full max-w-[420px] min-[1200px]:block" />}
      >
        <p className="sk-label leading-[1.35] text-sk-muted">
          {statCount} statistics · {chartCount} charts · {statSources.length} sources · Updated{" "}
          <time dateTime={UPDATED_ISO}>{UPDATED}</time>
        </p>
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-2">
            {statSections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="sk-label flex h-10 items-center gap-2 rounded-sk-pill bg-sk-surface px-4 text-sk-ink transition-colors hover:bg-sk-ink hover:text-white"
                >
                  <span className="text-sk-muted">{String(i + 1).padStart(2, "0")}</span>
                  {shortNames[s.id] ?? s.title}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#sources"
                className="sk-label flex h-10 items-center rounded-sk-pill bg-sk-ink px-4 text-white transition-opacity hover:opacity-80"
              >
                Sources &amp; how to cite
              </a>
            </li>
          </ul>
        </nav>
      </PageHeader>

      <div className="sk-container pb-8">
        <HeadlineNotes />
      </div>

      {statSections.map((section, si) => {
        const Art = sectionIllustrations[section.id as keyof typeof sectionIllustrations]
        const n = String(si + 1).padStart(2, "0")
        return (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="sk-container sk-section scroll-mt-24">
            <SectionIntro
              label={`${n} / ${total}`}
              title={section.title}
              lead={section.intro}
              titleId={`${section.id}-title`}
              aside={Art ? <Art className="hidden w-full max-w-[360px] min-[1200px]:block" /> : undefined}
            />
            {section.charts?.length ? (
              <div className="mt-12 grid items-stretch gap-4 min-[1200px]:grid-cols-2">
                {section.charts.map((c, ci) => (
                  <Reveal key={c.id} delay={0.05 * ci} className={cn(section.charts!.length % 2 === 1 && ci === section.charts!.length - 1 && "min-[1200px]:col-span-2")}>
                    <StatChart spec={c} source={sourceById.get(c.source)} index={`${n}.${ci + 1}`} />
                  </Reveal>
                ))}
              </div>
            ) : null}
            <h3 className="sk-label mt-12 text-sk-muted">Key figures</h3>
            <ul className="mt-4 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-3">
              {section.stats.map((stat) => {
                const source = sourceById.get(stat.source)
                return (
                  <li key={stat.figure + stat.text} className="flex flex-col gap-3 rounded-sk-large bg-sk-surface p-6">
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
        )
      })}

      <div className="sk-container pb-24">
        <section id="gaps" aria-labelledby="gaps-title" className="max-w-[880px] scroll-mt-28">
          <BracketLabel>Gaps</BracketLabel>
          <h2 id="gaps-title" className="sk-h3 mt-6">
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
          <BracketLabel>Sources</BracketLabel>
          <h2 id="sources-title" className="sk-h3 mt-6">
            Sources and how to cite
          </h2>
          <div className="mt-6 rounded-sk-large bg-sk-ink p-6 text-sk-paper min-[810px]:p-8">
            <h3 className="sk-label text-sk-muted-dark">How to cite this page</h3>
            <p className="sk-body mt-3">{nzStatsPage.howToCite}</p>
            <p className="sk-small mt-3 text-sk-muted-dark">
              Scalr (2026). <em>{nzStatsPage.h1}</em>. Updated {UPDATED}. {abs(nzStatsRoute).replace(/^https?:\/\//, "")}
            </p>
          </div>
          <ol className="mt-6 flex flex-col gap-4">
            {statSources.map((s, i) => (
              <li key={s.id} className="flex gap-4 rounded-sk-large bg-sk-surface p-6">
                <span className="sk-label text-sk-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="sk-body text-sk-ink">
                    <a href={s.url} target="_blank" rel="noopener" className="underline underline-offset-2">
                      {s.title}
                    </a>
                  </p>
                  <p className="sk-small mt-1 text-sk-muted">
                    {s.publisher}. Published {s.published}. {s.grade}.
                  </p>
                  <p className="sk-small mt-2 text-sk-muted">{s.method}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <h3 className="sk-label text-sk-muted">Updates</h3>
            <p className="sk-small mt-2 text-sk-muted">
              When a source publishes a new edition, we update the figures here and note the change below.
            </p>
            <ol className="mt-4 flex flex-col gap-3">
              {statUpdates.map((u) => (
                <li key={u.iso} className="sk-small flex flex-col gap-1 border-t border-sk-line pt-3 min-[810px]:flex-row min-[810px]:gap-6">
                  <time dateTime={u.iso} className="sk-label shrink-0 text-sk-ink min-[810px]:w-40">
                    {u.date}
                  </time>
                  <span className="text-sk-ink">{u.text}</span>
                </li>
              ))}
            </ol>
          </div>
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
