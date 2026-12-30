/**
 * Parts of /renders/cost only: the dark hero with the price scale, the published-price table, the
 * band of Scalr packs, rows that sit on the page's two-column grid, and the studio price lists.
 * Copy and figures come from src/content/v4/render-cost.ts.
 */
import Link from "next/link"

import {
  costHeroChart as chart,
  costPacks,
  costPage,
  costRanges,
  costRangesIntro,
  costSources,
  READ_ON,
  READ_ON_ISO,
  sourcesIntro,
} from "@/content/v4/render-cost"
import { rendersPacks, rendersRoute } from "@/content/v4/renders"
import { v4Routes } from "@/content/v4/site"
import { show3d } from "@/lib/v4/flags"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { CheckCircle, PlusCircle } from "../icons"
import { Reveal } from "../reveal"
import { BracketLabel, SectionIntro } from "../section-intro"
import { PackPrice } from "./pack-price"

/* ─── Hero ───────────────────────────────────────────────── */

export function CostHero() {
  return (
    <section aria-labelledby="cost-title" className="p-2">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-hero bg-sk-ink text-sk-paper">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(55%_70%_at_76%_55%,var(--sk-accent)_0%,transparent_70%)] opacity-70"
        />
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-[0.28]" />

        <div className="mx-auto grid max-w-[1424px] gap-10 px-4 pt-[112px] pb-4 min-[810px]:px-8 min-[810px]:pt-[144px] min-[810px]:pb-8 min-[1200px]:grid-cols-2 min-[1200px]:items-center min-[1200px]:gap-14 min-[1200px]:pt-[152px] min-[1200px]:pb-14">
          <div className="flex min-w-0 flex-col gap-5 max-[809px]:px-1 min-[810px]:gap-6">
            <BracketLabel className="text-sk-note">{costPage.label}</BracketLabel>
            <h1
              id="cost-title"
              className="sk-rise max-w-[620px] text-[clamp(34px,1.45rem+2.2vw,54px)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white"
            >
              {costPage.title}
            </h1>
            <p className="sk-lead sk-rise max-w-[540px] text-pretty text-sk-paper/85">{costPage.lead}</p>
            <div className="sk-rise mt-1 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
              <Button href={`${rendersRoute}#upload`} label="Upload your plans" variant="light" className="w-full min-[480px]:w-fit" />
              <Button
                href="#scalr-prices"
                label="See Scalr's packs"
                className="w-full bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 min-[480px]:w-fit"
              />
            </div>
            <p className="sk-small text-sk-paper/70">
              Checked <time dateTime={READ_ON_ISO}>{READ_ON}</time> by{" "}
              <Link href={v4Routes.about} className="text-sk-paper underline underline-offset-4">
                Karan
              </Link>
              , who runs Scalr and sells renders.
            </p>
          </div>

          <PriceScale />
        </div>
      </div>
      {/* The fixed nav appears once this scrolls past. Same id as NAV_TRIGGER_ID in ../header, written out
          because a value exported from a client file can't be read in this server component. */}
      <div id="nav-trigger" aria-hidden="true" />
    </section>
  )
}

/** Every studio's starting price as a dot on one shared scale, with Scalr's price per image under it. */
function PriceScale() {
  return (
    <figure className="sk-rise min-w-0 rounded-sk-large bg-sk-surface p-5 text-sk-ink shadow-[0_24px_80px_rgb(0_0_0/0.4)] min-[810px]:p-8">
      <figcaption>
        <span className="sk-h5 block">{chart.title}</span>
        <span className="sk-small mt-1 block text-sk-muted">{chart.note}</span>
      </figcaption>
      <ul className="mt-7 flex flex-col gap-7">
        {chart.rows.map((row) => (
          <li key={row.name} className={cn(row.own && "border-t border-sk-line pt-6")}>
            <div className="flex items-baseline justify-between gap-4 max-[374px]:flex-col max-[374px]:gap-1">
              <p className="min-w-0">
                <span className="sk-body-l font-semibold">{row.name}</span>{" "}
                <span className="sk-small block text-sk-muted min-[480px]:ml-1 min-[480px]:inline">{row.detail}</span>
              </p>
              <p className="sk-h6 shrink-0 tabular-nums">{row.range}</p>
            </div>
            <Track prices={row.prices} own={row.own} />
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="sk-small relative mx-2 mt-2 h-5 text-sk-muted tabular-nums">
        {chart.ticks.map((t, i) => (
          <span
            key={t}
            className={cn("absolute", i === 0 ? "-left-2" : i === chart.ticks.length - 1 ? "-right-2" : "-translate-x-1/2")}
            style={i === 0 || i === chart.ticks.length - 1 ? undefined : { left: `${(t / chart.max) * 100}%` }}
          >
            ${t.toLocaleString("en-NZ")}
          </span>
        ))}
      </div>
    </figure>
  )
}

function Track({ prices, own }: { prices: readonly number[]; own?: boolean }) {
  const at = (n: number) => `${(n / chart.max) * 100}%`
  const low = Math.min(...prices)
  const high = Math.max(...prices)
  return (
    <div aria-hidden="true" className="relative mx-2 mt-3 h-8">
      <span className="absolute -inset-x-2 top-1/2 h-px bg-sk-line" />
      {high > low ? (
        <span className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sk-accent/25" style={{ left: at(low), width: at(high - low) }} />
      ) : null}
      {prices.map((p, i) => {
        // Studios with the same price sit one above the other, so every dot can be counted.
        const same = prices.filter((q) => q === p).length
        const nth = prices.slice(0, i).filter((q) => q === p).length
        const shift = (nth - (same - 1) / 2) * 16
        return (
          <span
            key={i}
            className={cn("absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white", own ? "bg-sk-ink" : "bg-sk-accent")}
            style={{ left: at(p), top: `calc(50% + ${shift}px)` }}
          />
        )
      })}
    </div>
  )
}

/* ─── Published prices ───────────────────────────────────── */

/** One real table at every width, so prices can be compared across on a phone too. */
export function PriceTable() {
  const c = costRangesIntro
  return (
    <section id="published-prices" aria-labelledby="published-prices-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="published-prices-title" />
      <div className="mt-10 rounded-sk-large bg-sk-surface px-4 py-2 min-[810px]:px-8 min-[810px]:py-4 min-[1200px]:mt-16">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{c.title}</caption>
          <colgroup>
            <col className="w-[44%] min-[810px]:w-1/2" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr className="sk-small text-sk-muted">
              {c.columns.map((name) => (
                <th key={name} scope="col" className="py-4 pr-3 align-bottom font-medium last:pr-0">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {costRanges.map((r) => (
              <tr key={r.item} className="border-t border-sk-line">
                <th scope="row" className="py-4 pr-3 align-top min-[810px]:py-5">
                  <span className="sk-body block font-semibold max-[374px]:text-[15px] min-[810px]:text-[20px]">{r.item}</span>
                  {r.note ? <span className="sk-small mt-1 block text-sk-muted">{r.note}</span> : null}
                </th>
                <Price value={r.au} />
                <Price value={r.nz} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sk-body mt-6 max-w-[820px] px-2 text-sk-muted">
        {c.foot}{" "}
        <a href="#sources" className="underline underline-offset-4 hover:text-sk-ink">
          See each studio&apos;s prices
        </a>
      </p>
    </section>
  )
}

function Price({ value }: { value: string | null }) {
  return (
    <td className={cn("sk-body py-4 pr-3 align-top tabular-nums last:pr-0 max-[374px]:text-[14px] min-[810px]:py-5 min-[810px]:text-[18px] min-[1200px]:text-[20px]", !value && "text-sk-muted")}>
      {value ?? "None published"}
    </td>
  )
}

/* ─── Scalr's packs ──────────────────────────────────────── */

export function PackBand() {
  const c = costPacks
  return (
    <section id="scalr-prices" aria-labelledby="scalr-prices-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="scalr-prices-title" />
      <Reveal className="mt-10 min-[1200px]:mt-16">
        <ul className="grid rounded-sk-large bg-sk-surface px-6 min-[810px]:px-8 min-[1200px]:grid-cols-3 min-[1200px]:px-0 min-[1200px]:py-10">
          {rendersPacks.packs.map((pack) => (
            <li
              key={pack.id}
              className="flex flex-col gap-6 border-t border-sk-line py-8 first:border-t-0 min-[1200px]:border-t-0 min-[1200px]:border-l min-[1200px]:px-10 min-[1200px]:py-2 min-[1200px]:first:border-l-0"
            >
              <div>
                <h3 className="sk-h5">{pack.name}</h3>
                <p className="sk-body mt-1 text-sk-muted">{pack.for}</p>
              </div>
              <div>
                <p>
                  <PackPrice price={pack.price} />
                </p>
                <p className="sk-body mt-2 text-sk-muted min-[1200px]:min-h-[45px]">{c.perStill[pack.id]}</p>
              </div>
              <ul aria-label={`${pack.name} includes`} className="flex flex-col gap-3">
                {pack.includes.map((f) => (
                  <li key={f} className="sk-body flex items-start gap-3">
                    <CheckCircle className="mt-px size-5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                href={`${rendersRoute}?pack=${pack.id}#upload`}
                label="Start with this pack"
                variant={pack.featured ? "dark" : "light"}
                block
                className={cn("mt-auto", !pack.featured && "ring-1 ring-sk-ink/15 ring-inset")}
              />
            </li>
          ))}
        </ul>
      </Reveal>
      <div className="sk-body mt-6 flex max-w-[820px] flex-col gap-2 px-2 text-sk-muted">
        <p>{rendersPacks.footnote}</p>
        {show3d ? (
          <p>
            These packs are stills, video and floor plans. A 3D home that buyers can change themselves is priced separately.{" "}
            <Link href={`${v4Routes.interactive3d}#packs`} className="underline underline-offset-4 hover:text-sk-ink">
              See interactive 3D
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  )
}

/* ─── Rows on the page grid ──────────────────────────────── */

/** Title on the left, text on the right, on the same two columns as the section heading. */
export function CostRows({
  id,
  label,
  title,
  rows,
}: {
  id: string
  label: string
  title: string
  rows: readonly { title: string; body: string }[]
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={label} title={title} titleId={`${id}-title`} />
      <ul className="mt-10 min-[1200px]:mt-16">
        {rows.map((row) => (
          <li
            key={row.title}
            className="grid gap-2 border-t border-sk-line py-6 min-[810px]:py-7 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16"
          >
            <h3 className="sk-h6">{row.title}</h3>
            <p className="sk-body-l max-w-[68ch] text-sk-muted">{row.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ─── Studio price lists ─────────────────────────────────── */

/** Eight closed rows; each opens to that studio's prices. Plain <details>, so it works without JS. */
export function SourceList() {
  return (
    <section id="sources" aria-labelledby="sources-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={sourcesIntro.label} title={sourcesIntro.title} lead={sourcesIntro.lead} titleId="sources-title">
        <div className="mt-4 rounded-sk-large bg-sk-surface px-5 min-[810px]:px-8">
          {costSources.map((s) => (
            <details key={s.url} className="group border-t border-sk-line first:border-t-0">
              <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="sk-h6 block">{s.name}</span>
                  <span className="sk-small block text-sk-muted">{s.place}</span>
                </span>
                <span className="sk-body shrink-0 text-sk-muted tabular-nums">{s.from}</span>
                <PlusCircle className="size-6 shrink-0 text-sk-muted transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" strokeWidth={1.5} />
              </summary>
              <div className="pb-7">
                <dl className="flex flex-col gap-2.5">
                  {s.prices.map(([item, price]) => (
                    <div key={item} className="sk-body flex items-baseline justify-between gap-6">
                      <dt className="text-sk-muted">{item}</dt>
                      <dd className="shrink-0 text-right tabular-nums">{price}</dd>
                    </div>
                  ))}
                </dl>
                <p className="sk-small mt-4 text-sk-muted">
                  {s.note}{" "}
                  <a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="text-sk-ink underline underline-offset-4">
                    Open {s.name}&apos;s page
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </div>
            </details>
          ))}
        </div>
      </SectionIntro>
    </section>
  )
}
