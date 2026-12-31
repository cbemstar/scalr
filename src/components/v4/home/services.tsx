/**
 * 5. Services as a bento grid: one dark panel (r32) with the giant title, then a grid of
 * gradient tiles. Each service gets a tile with its own drawn visual (SVG and CSS only, no
 * chart library), and smaller tiles carry the tool stacks and the intro call.
 * Styled after a dark finance bento Karan picked on Craftwork, recoloured to fit Scalr: each
 * service tile takes its platform's colour (Webflow blue, Google's four colours, a note yellow
 * for email) and the call tile uses the site's own light CTA.
 * Websites and Google Ads lead, matching the hero's headline; the tiles follow the order in home.ts.
 * Every chart-like mark here is decoration: no tile shows a number or a client result.
 */
import Image from "next/image"
import Link from "next/link"

import { services } from "@/content/v4/home"
import { readyExamples } from "@/content/v4/renders"
import { logo, type ServiceLogo } from "@/content/v4/service-logos"
import { v4Contact, type NavLink } from "@/content/v4/site"

import {
  CompareSlider,
  CompareSliderAfter,
  CompareSliderBefore,
  CompareSliderHandle,
  CompareSliderLabel,
} from "../craftwork/compare-slider"
import { GiantTitle } from "../giant-title"
import { keepWords } from "../keep-words"

/** Accent taken from the AI tile, so the whole grid shares one highlight. */
const ACCENT = "#C8CEFF"
const STEP_COLOURS = ["#5B6BFF", "#A9B2FF", "#D7DBFF", "#FFFFFF"]
/** Google brand colours, for the Google Ads tile only. */
const GOOGLE = { blue: "#4285F4", red: "#EA4335", yellow: "#FBBC04", green: "#34A853" }

type ServiceItem = (typeof services.items)[number]

/** Look services up by id, so the tiles keep their places whatever order home.ts lists them in. */
function byId(id: string): ServiceItem {
  const item = services.items.find((s) => s.id === id)
  if (!item) throw new Error(`services: no item with id "${id}"`)
  return item
}
/** The service's number in the content order (1-based), for the "01 / 04" eyebrow. */
function num(item: ServiceItem) {
  return services.items.indexOf(item) + 1
}

const ai = byId("ai-consulting")
const webflow = byId("webflow")
const googleAds = byId("google-ads")
const email = byId("email")

/** Links to the service's own pages (Christchurch service pages), when it has any. */
function ServiceLink({ item, className = "" }: { item: ServiceItem; className?: string }) {
  const links: NavLink[] = []
  if ("link" in item && item.link) links.push(item.link)
  if ("more" in item && item.more) links.push(item.more)
  if (links.length === 0) return null
  return (
    <div className={`mt-4 flex flex-col items-start ${className}`}>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="sk-label w-fit py-2 leading-[1.35] underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
        >
          {l.label}{"\u00a0"}→
        </Link>
      ))}
    </div>
  )
}

function Tile({
  className = "",
  style,
  children,
  as: As = "article",
  labelledBy,
}: {
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
  as?: "article" | "div"
  labelledBy?: string
}) {
  return (
    <As
      aria-labelledby={labelledBy}
      className={`relative isolate flex flex-col overflow-hidden rounded-sk-large p-6 min-[1200px]:p-7 ${className}`}
      style={style}
    >
      {children}
    </As>
  )
}

function Eyebrow({ index, children, className = "" }: { index?: number; children: React.ReactNode; className?: string }) {
  return (
    <p className={`sk-label flex items-center justify-between gap-3 text-[12.5px] ${className}`}>
      <span>{children}</span>
      {index ? (
        <span className="opacity-60">
          {String(index).padStart(2, "0")} / {String(services.items.length).padStart(2, "0")}
        </span>
      ) : null}
    </p>
  )
}

function Tags({ items, note }: { items: readonly string[]; note?: string }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="sk-label rounded-full bg-black/35 px-3 py-2 text-[11.5px] text-white backdrop-blur-sm">
          {t}
        </li>
      ))}
      {note ? <li className="sk-label rounded-full bg-white px-3 py-2 text-[11.5px] text-sk-ink">{note}</li> : null}
    </ul>
  )
}

function LogoChip({ l, size = 28, dark = false }: { l: ServiceLogo; size?: number; dark?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[8px] bg-white ${dark ? "ring-1 ring-sk-ink/10" : ""}`}
      style={{ width: l.wordmark ? "auto" : size, height: size, padding: l.wordmark ? "0 9px" : Math.round(size * 0.18) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img
        src={l.src}
        alt={l.wordmark ? l.name : ""}
        width={l.width}
        height={l.height}
        loading="lazy"
        className={l.wordmark ? "h-4 w-auto" : "h-full w-full object-contain"}
      />
    </span>
  )
}

/** A row of thin ticks, some lit, like the reference's runway strips. */
function Ticks({ lit, total = 34, className = "" }: { lit: number; total?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex h-5 items-end gap-[3px] ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full"
          style={{ height: i % 4 === 0 ? "100%" : "70%", background: i < lit ? ACCENT : "rgb(255 255 255 / 0.22)" }}
        />
      ))}
    </div>
  )
}

/* ---------------------------------------------------------------- visuals */

/** Three streams of admin (enquiries, quotes, invoices) merging into one draft for a person to approve. */
function AdminStreams() {
  const bands = [
    { y: 34, c: "#ffffff", label: "Enquiries" },
    { y: 95, c: "#A9B2FF", label: "Quotes" },
    { y: 156, c: "#7F8CFF", label: "Invoices" },
  ]
  return (
    <div aria-hidden="true" className="relative mt-6 h-[190px] w-full">
      <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          {bands.map((b, i) => (
            <linearGradient key={i} id={`svc-fade-${i}`} x1="0" x2="1">
              <stop offset="0" stopColor={b.c} stopOpacity="0" />
              <stop offset="0.3" stopColor={b.c} stopOpacity="0.85" />
              <stop offset="1" stopColor={b.c} stopOpacity="1" />
            </linearGradient>
          ))}
        </defs>
        {bands.map((b, i) => {
          const t = 80 + i * 10
          return (
            <path
              key={i}
              d={`M0 ${b.y - 13} C 230 ${b.y - 13}, 300 ${t}, 470 ${t} L 600 ${t} L 600 ${t + 9} L 470 ${t + 9} C 300 ${t + 9}, 230 ${b.y + 13}, 0 ${b.y + 13} Z`}
              fill={`url(#svc-fade-${i})`}
            />
          )
        })}
        <line x1="470" x2="470" y1="18" y2="172" stroke="white" strokeOpacity="0.55" strokeDasharray="2 4" />
      </svg>
      {bands.map((b) => (
        <span
          key={b.label}
          className="sk-label absolute whitespace-nowrap left-[6%] -translate-y-1/2 rounded-full bg-black/80 px-2.5 py-1.5 text-[11px] text-white"
          style={{ top: `${(b.y / 190) * 100}%` }}
        >
          {b.label}
        </span>
      ))}
      <span className="sk-label absolute whitespace-nowrap top-0 left-[78%] -translate-x-1/2 rounded-full bg-black/80 px-2.5 py-1.5 text-[11px] text-white">
        AI draft
      </span>
      <span
        className="sk-label absolute whitespace-nowrap right-0 bottom-0 rounded-full bg-white px-2.5 py-1.5 text-[11px] text-sk-ink"
      >
        You approve ✓
      </span>
    </div>
  )
}

/** Half-ring of ticks split into the four steps of an AI project. */
function StepGauge({ steps }: { steps: readonly string[] }) {
  const n = 44
  return (
    <svg aria-hidden="true" viewBox="0 0 220 120" className="mx-auto mt-4 w-full max-w-[250px]">
      {Array.from({ length: n }, (_, i) => {
        const a = Math.PI + (i / (n - 1)) * Math.PI
        const step = Math.min(steps.length - 1, Math.floor((i / n) * steps.length))
        const r1 = 80
        const r2 = i % 11 === 0 ? 102 : 96
        return (
          <line
            key={i}
            x1={110 + r1 * Math.cos(a)}
            y1={112 + r1 * Math.sin(a)}
            x2={110 + r2 * Math.cos(a)}
            y2={112 + r2 * Math.sin(a)}
            stroke={STEP_COLOURS[step]}
            strokeWidth="3"
            strokeLinecap="round"
          />
        )
      })}
      <text x="110" y="96" textAnchor="middle" fill="white" fontSize="44" fontWeight="600" letterSpacing="-1">
        {steps.length}
      </text>
      <text x="110" y="114" textAnchor="middle" fill="rgb(255 255 255 / 0.55)" fontSize="11">
        steps, start to finish
      </text>
    </svg>
  )
}

/** A browser frame with a wireframe page: hero, button and three blocks. */
function SiteWireframe() {
  return (
    <div aria-hidden="true" className="mt-6 rounded-[14px] border border-white/25 bg-black/25 p-3 backdrop-blur-sm">
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white/50" />
        <span className="h-2 w-2 rounded-full bg-white/50" />
        <span className="h-2 w-2 rounded-full bg-white/50" />
        <span className="ml-2 h-4 flex-1 rounded-full bg-white/10" />
      </div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-3">
        <div className="space-y-2">
          <span className="block h-3 w-4/5 rounded-full bg-white" />
          <span className="block h-3 w-3/5 rounded-full bg-white/80" />
          <span className="block h-2 w-full rounded-full bg-white/30" />
          <span className="block h-2 w-5/6 rounded-full bg-white/30" />
          <span className="mt-3 inline-block h-6 w-24 rounded-full bg-white" />
        </div>
        <div className="rounded-[10px] bg-white/15" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-10 rounded-[8px] bg-white/10" />
        ))}
      </div>
    </div>
  )
}

/** One line per Google Ads job, each with a small rising line. */
function AdsRows({ items }: { items: readonly string[] }) {
  const paths = [
    "M0 18 C 10 16, 18 10, 28 12 S 46 6, 60 4",
    "M0 14 C 12 18, 20 6, 30 10 S 48 12, 60 6",
    "M0 20 C 14 18, 22 12, 34 12 S 50 8, 60 5",
    "M0 12 C 10 14, 22 16, 32 10 S 50 4, 60 3",
  ]
  const ends = [4, 6, 5, 3]
  return (
    <ul className="mt-4 divide-y divide-white/15">
      {items.map((t, i) => (
        <li key={t} className="flex items-center justify-between gap-4 py-3">
          <span className="text-[15px] font-semibold text-white">{t}</span>
          <svg aria-hidden="true" viewBox="0 0 64 24" className="h-6 w-20 shrink-0">
            <path d={paths[i % 4]} fill="none" stroke="rgb(255 255 255 / 0.7)" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="60" cy={ends[i % 4]} r="2.6" fill={[GOOGLE.blue, GOOGLE.red, GOOGLE.yellow, GOOGLE.green][i % 4]} />
          </svg>
        </li>
      ))}
    </ul>
  )
}

/** Bars for each email in a follow-up flow; the last one lit. */
function FlowBars() {
  const bars = [
    { label: "Welcome", h: 58 },
    { label: "Nurture", h: 38 },
    { label: "Review", h: 74 },
    { label: "Re-book", h: 92 },
  ]
  return (
    <div aria-hidden="true" className="mt-auto flex h-[170px] items-end justify-between gap-3 pt-6">
      {bars.map((b, i) => (
        <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <div className="relative flex h-full w-full max-w-[34px] items-end rounded-full bg-sk-ink/10">
            <span className="w-full rounded-full" style={{ height: `${b.h}%`, background: i === bars.length - 1 ? "var(--sk-ink)" : "rgb(17 18 18 / 0.35)" }} />
          </div>
          <span className="sk-label text-[10px] text-sk-ink/70">{b.label}</span>
        </div>
      ))}
    </div>
  )
}

/** A short list of tools, one row each. */
function StackRows({ title, rows }: { title: string; rows: { l: ServiceLogo; use: string }[] }) {
  return (
    <Tile as="div" className="h-full bg-sk-dark-4 ring-1 ring-white/10">
      <Eyebrow className="text-white/55">{title}</Eyebrow>
      <ul className="mt-5 space-y-3">
        {rows.map(({ l, use }) => (
          <li key={l.name} className="flex items-center gap-3">
            <LogoChip l={l} size={26} />
            <span className="min-w-0 flex-1 text-[14.5px] leading-[1.25] font-semibold text-white">{l.name}</span>
            <span className="sk-label shrink-0 text-[11px] text-white/50">{use}</span>
          </li>
        ))}
      </ul>
    </Tile>
  )
}

const PAIR_SIZES = "(min-width: 1200px) 50vw, 100vw"
/** Smaller on phones, and in opposite corners on the narrowest, so the two labels never meet. */
const PAIR_LABEL =
  "max-[480px]:px-2 max-[480px]:text-[12px] max-[379px]:data-[side=after]:top-auto max-[379px]:data-[side=after]:bottom-3"

/** The render example shown in the tile's before and after slider. */
function rendersPair() {
  const pair = readyExamples().find((e) => e.id === services.renders.pairId)
  if (!pair?.after) throw new Error(`services: no finished render example "${services.renders.pairId}"`)
  return { ...pair, after: pair.after }
}

/** Off-plan renders for builders and developers: drag between the drawing they send and the picture they get. */
function RendersTile() {
  const r = services.renders
  const pair = rendersPair()
  return (
    <Tile
      labelledBy="service-renders"
      className="bg-sk-dark-4 ring-1 ring-white/10 min-[810px]:col-span-6 min-[1200px]:col-span-12"
    >
      <div className="grid gap-8 min-[1200px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[1200px]:gap-10">
        <div className="flex flex-col">
          <Eyebrow className="text-white/75">{r.eyebrow}</Eyebrow>
          <h3 id="service-renders" className="sk-h3 mt-4 text-white">
            {r.title}
          </h3>
          <p className="sk-body mt-3 max-w-[560px] text-white/85">{r.body}</p>
          <div className="mt-4 flex flex-col items-start min-[1200px]:mt-auto min-[1200px]:pt-8">
            {r.links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="sk-label w-fit py-2 leading-[1.35] text-white underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
              >
                {l.label}{"\u00a0"}→
              </Link>
            ))}
          </div>
        </div>
        {/* pan-y: a finger moving up or down still scrolls the page; sideways moves the divider. */}
        <CompareSlider
          defaultValue={42}
          aria-label={`${pair.title}: drag to compare`}
          className="aspect-[7/5] touch-pan-y self-center bg-[#f6f6f4] ring-white/10"
        >
          <CompareSliderAfter>
            <Image src={pair.after.src} alt={pair.after.alt} fill sizes={PAIR_SIZES} draggable={false} />
          </CompareSliderAfter>
          <CompareSliderBefore className="bg-[#f6f6f4]">
            <Image src={pair.before.src} alt={pair.before.alt} fill sizes={PAIR_SIZES} draggable={false} />
          </CompareSliderBefore>
          <CompareSliderHandle />
          <CompareSliderLabel side="before" className={PAIR_LABEL}>{pair.beforeLabel}</CompareSliderLabel>
          <CompareSliderLabel side="after" className={PAIR_LABEL}>{pair.afterLabel}</CompareSliderLabel>
        </CompareSlider>
      </div>
    </Tile>
  )
}

/* ---------------------------------------------------------------- section */

const BG = {
  // Kept from the reference: the indigo tile and the grey gauge tile.
  ai: "radial-gradient(120% 90% at 85% 0%, #b9a3ff 0%, transparent 55%), radial-gradient(90% 80% at 10% 110%, #4d5bff 0%, transparent 60%), linear-gradient(160deg, #3f2bd9 0%, #0b0b4a 55%, #2734ff 100%)",
  gauge: "radial-gradient(120% 80% at 50% 0%, #3a3a3a 0%, #151515 70%)",
  // Intro call: the site's own white CTA on dark.
  call: "radial-gradient(120% 120% at 100% 0%, #ffffff 0%, transparent 60%), linear-gradient(160deg, #f6f6f6 0%, #e4e6ef 100%)",
  // Webflow's brand blue (#146EF5).
  webflow: "radial-gradient(100% 80% at 100% 0%, #6aa6ff 0%, transparent 55%), linear-gradient(160deg, #146EF5 0%, #0a3a8f 55%, #1259d6 100%)",
  // Google Ads: near-black so the four Google colours carry the brand.
  googleAds: "radial-gradient(90% 60% at 0% 0%, rgb(66 133 244 / 0.35) 0%, transparent 60%), radial-gradient(80% 60% at 100% 100%, rgb(251 188 4 / 0.22) 0%, transparent 60%), linear-gradient(170deg, #1c1f26 0%, #0e0f12 100%)",
  // Email: the site's sticky-note yellow, close to Mailchimp's.
  email: "radial-gradient(100% 70% at 100% 0%, #fff4e0 0%, transparent 55%), linear-gradient(170deg, #fdebb4 0%, #f9dc92 100%)",
}

export function Services() {
  const steps = ai.steps ?? []
  return (
    <section id="services" aria-labelledby="services-title" className="sk-container sk-section scroll-mt-24">
      <div className="sk-on-dark rounded-sk-hero bg-black text-sk-paper">
        <div className="px-4 pt-12 min-[1200px]:pt-[80px]">
          <GiantTitle id="services-title" tone="dark" estimate={4.4}>
            {services.title}
          </GiantTitle>
        </div>

        <div className="grid gap-3 p-3 min-[810px]:grid-cols-6 min-[1200px]:grid-cols-12 min-[1200px]:gap-4 min-[1200px]:p-4">
          {/* Webflow websites */}
          <Tile labelledBy={`service-${webflow.id}`} className="min-[810px]:col-span-3 min-[1200px]:col-span-7" style={{ background: BG.webflow }}>
            <Eyebrow index={num(webflow)} className="text-white/80">
              Websites
            </Eyebrow>
            <h3 id={`service-${webflow.id}`} className="sk-h3 mt-4 text-white">
              {webflow.title}
            </h3>
            <p className="sk-body mt-3 max-w-[560px] text-white/85">{webflow.body}</p>
            <ServiceLink item={webflow} className="text-white" />
            <SiteWireframe />
            <div className="mt-5">
              <Tags items={webflow.tags} note={webflow.note} />
            </div>
          </Tile>

          {/* Google Ads */}
          <Tile labelledBy={`service-${googleAds.id}`} className="min-[810px]:col-span-3 min-[1200px]:col-span-5" style={{ background: BG.googleAds }}>
            <Eyebrow index={num(googleAds)} className="text-white/80">
              Ads
            </Eyebrow>
            <h3 id={`service-${googleAds.id}`} className="sk-h3 mt-4 text-white">
              {googleAds.title}
            </h3>
            <p className="sk-body mt-3 text-white/85">{googleAds.body}</p>
            <ServiceLink item={googleAds} className="text-white" />
            <div aria-hidden="true" className="mt-5 flex gap-1">
              <span className="h-1.5 flex-[3] rounded-full" style={{ background: GOOGLE.blue }} />
              <span className="h-1.5 flex-[2] rounded-full" style={{ background: GOOGLE.red }} />
              <span className="h-1.5 flex-[2] rounded-full" style={{ background: GOOGLE.yellow }} />
              <span className="h-1.5 flex-1 rounded-full" style={{ background: GOOGLE.green }} />
            </div>
            <AdsRows items={googleAds.tags} />
            <p className="sk-label mt-auto pt-4 text-[11px] text-white/75">{googleAds.note}</p>
          </Tile>

          {/* What the two lead services run on, the intro call, then the AI tools that lead into the AI tile. */}
          <div className="min-[810px]:col-span-3">
            <StackRows
              title="Website stack"
              rows={[
                { l: logo.webflow, use: "Build" },
                { l: logo.mcp, use: "AI edits" },
                { l: logo.figma, use: "Design" },
                { l: logo.searchConsole, use: "Indexing" },
              ]}
            />
          </div>
          <div className="min-[810px]:col-span-3">
            <StackRows
              title="Ads stack"
              rows={[
                { l: logo.googleAds, use: "Campaigns" },
                { l: logo.tagManager, use: "Tracking" },
                { l: logo.analytics, use: "Reporting" },
                { l: logo.searchConsole, use: "Organic" },
              ]}
            />
          </div>

          {/* Intro call */}
          <Tile as="div" className="min-h-[220px] min-[810px]:col-span-3" style={{ background: BG.call }}>
            <Eyebrow className="text-sk-ink/60">Free intro call</Eyebrow>
            <a
              href={v4Contact.bookingLink}
              className="mt-auto block pt-8 text-[40px] leading-none font-semibold tracking-[-0.03em] text-sk-ink underline-offset-4 hover:underline"
            >
              ↗ Book a call
            </a>
            <p className="mt-3 text-[13px] font-medium text-sk-muted">30 minutes by video. No pitch.</p>
          </Tile>

          {/* AI tools */}
          <Tile as="div" className="bg-sk-dark-4 ring-1 ring-white/10 min-[810px]:col-span-3">
            <Eyebrow className="text-white/55">AI tools I use</Eyebrow>
            <ul className="mt-5 flex flex-wrap gap-2">
              {[logo.claude, logo.claudeCode, logo.chatgpt, logo.codex, logo.gemini, logo.cursor, logo.make, logo.zapier].map((l) => (
                <li key={l.name} title={l.name}>
                  <LogoChip l={l} size={34} />
                  {"wordmark" in l && l.wordmark ? null : <span className="sr-only">{l.name}</span>}
                </li>
              ))}
            </ul>
            <Ticks lit={14} className="mt-auto pt-6" />
          </Tile>

          {/* AI consulting */}
          <Tile labelledBy={`service-${ai.id}`} className="min-[810px]:col-span-6" style={{ background: BG.ai }}>
            <Eyebrow index={num(ai)} className="text-white/75">
              AI
            </Eyebrow>
            <h3 id={`service-${ai.id}`} className="sk-h4 mt-4 text-white">
              {keepWords(ai.title)}
            </h3>
            <p className="sk-small mt-3 max-w-[560px] text-white/85">{ai.body}</p>
            <AdminStreams />
            <div className="mt-5">
              <Tags items={ai.tags} note={ai.note} />
            </div>
          </Tile>

          {/* How an AI project runs */}
          <Tile as="div" className="ring-1 ring-white/10 min-[810px]:col-span-3" style={{ background: BG.gauge }}>
            <Eyebrow className="text-white/60">How an AI project runs</Eyebrow>
            <StepGauge steps={steps} />
            <ol className="mt-auto divide-y divide-white/10 pt-4">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="flex shrink-0 items-center gap-2.5 text-[14.5px] font-semibold text-white">
                    <span className="h-2 w-2 rounded-full" style={{ background: STEP_COLOURS[i] }} />
                    {s}
                  </span>
                  <span className="sk-label min-w-0 text-right text-[11px] leading-[1.35] text-white/50">{ai.tags[i]}</span>
                </li>
              ))}
            </ol>
          </Tile>

          {/* Email */}
          <Tile labelledBy={`service-${email.id}`} className="min-[810px]:col-span-3" style={{ background: BG.email }}>
            <Eyebrow index={num(email)} className="text-sk-ink/60">
              Email
            </Eyebrow>
            <h3 id={`service-${email.id}`} className="sk-h4 mt-4 text-sk-ink">
              {email.title}
            </h3>
            <p className="sk-small mt-3 text-sk-ink/80">{email.body}</p>
            <ServiceLink item={email} className="text-sk-ink" />
            <div className="mt-4 flex flex-wrap gap-2">
              <LogoChip l={logo.mailchimp} size={26} dark />
              <LogoChip l={logo.resend} size={26} dark />
            </div>
            <FlowBars />
          </Tile>

          <RendersTile />
        </div>
      </div>
    </section>
  )
}
