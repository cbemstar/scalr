/**
 * A Google Ads client's dashboard, written for business owners who don't know Google Ads: one
 * plain sentence on where things stand, three numbers that matter, the audit as "going well" and
 * "what I'm fixing" cards with a simple status, and the latest changes. Everything else (all
 * months, every change, what's included, what the words mean) sits in panels that open on tap.
 * When Karan has published a written report, that comes first instead.
 */
import { ChangesTimeline } from "@/components/v4/clients/changes-timeline"
import { Collapsible } from "@/components/v4/clients/collapsible"
import { ReportView } from "@/components/v4/clients/report"
import { CheckCircle } from "@/components/v4/icons"
import { BracketLabel } from "@/components/v4/section-intro"
import { v4Contact } from "@/content/v4/site"
import {
  AD_SPEND_NOTE,
  CLIENT_STAGES,
  costPerLead,
  dayLabel,
  FINDING_STATUS,
  leadWordOf,
  monthName,
  nzd,
  plural,
  sortedMonths,
  sortedUpdates,
  UPDATE_CATEGORIES,
  type AdsClient,
  type FindingStatus,
} from "@/lib/v4/clients"
import { firstName } from "@/lib/v4/renders"
import { cn } from "@/lib/utils"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const STATUS_STYLE: Record<FindingStatus, string> = {
  fixed: "bg-[#d6f5dd] text-[#1f5a32]",
  doing: "bg-sk-note text-sk-ink",
  next: "bg-sk-surface text-sk-muted",
  yours: "bg-[#e8edf6] text-sk-accent",
}

function StatusTag({ status }: { status: FindingStatus }) {
  return (
    <span className={cn("sk-label inline-flex items-center gap-1.5 rounded-sk-pill px-2.5 py-1.5 text-[11px]", STATUS_STYLE[status])}>
      {status === "fixed" ? <CheckCircle className="size-3.5" /> : <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {FINDING_STATUS[status]}
    </span>
  )
}

function Stages({ client }: { client: AdsClient }) {
  const current = CLIENT_STAGES.findIndex((s) => s.id === client.stage)
  const pct = ((current + 0.5) / CLIENT_STAGES.length) * 100
  return (
    <div className="flex flex-col gap-4 rounded-sk-card bg-sk-surface px-6 py-6 min-[810px]:px-8">
      <p className="sk-label text-sk-muted">Where we&apos;re up to</p>
      <div className="h-2 overflow-hidden rounded-full bg-sk-bg" aria-hidden="true">
        <div className="h-full rounded-full bg-sk-ink" style={{ width: `${pct}%` }} />
      </div>
      <ol className="grid grid-cols-2 gap-x-4 gap-y-3 min-[810px]:grid-cols-4" aria-label="Steps of your service">
        {CLIENT_STAGES.map((s, i) => {
          const done = i < current
          const now = i === current
          return (
            <li key={s.id} aria-current={now ? "step" : undefined} className="flex flex-col gap-1">
              <span className={cn("sk-body flex items-center gap-2 font-semibold", !done && !now && "text-sk-muted")}>
                {done ? (
                  <CheckCircle className="size-4 text-[#1f7a3d]" />
                ) : (
                  <span aria-hidden="true" className={cn("size-2 rounded-full", now ? "bg-sk-ink" : "bg-sk-line")} />
                )}
                {s.label}
                <span className="sr-only">{done ? " (done)" : now ? " (now)" : " (later)"}</span>
              </span>
              {now ? <span className="sk-small text-sk-muted">{s.detail}</span> : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** "Better than October" in plain words, with the percentage only as support. */
function trend(now: number, before: number | undefined, lowerIsBetter: boolean, prevName: string) {
  if (before === undefined || before === 0 || now === before) return undefined
  const better = lowerIsBetter ? now < before : now > before
  const pct = Math.abs(Math.round(((now - before) / before) * 100))
  return { text: `${better ? "Better" : "Worse"} than ${prevName} (${now > before ? "up" : "down"} ${pct}%)`, better }
}

function Tile({
  label,
  value,
  explain,
  change,
}: {
  label: string
  value: string
  explain: string
  change?: { text: string; better: boolean }
}) {
  return (
    <div className="@container flex flex-col gap-3 rounded-sk-panel bg-sk-bg p-5">
      <span className="sk-label leading-[1.35] text-sk-muted">{label}</span>
      <span className="sk-stat text-[clamp(28px,17cqw,48px)]">{value}</span>
      {change ? (
        <span className={cn("sk-small font-semibold", change.better ? "text-[#1f7a3d]" : "text-sk-error")}>{change.text}</span>
      ) : null}
      <span className="sk-small text-sk-muted">{explain}</span>
    </div>
  )
}

function Results({ client }: { client: AdsClient }) {
  const word = leadWordOf(client)
  const months = sortedMonths(client)
  if (months.length === 0) {
    return (
      <p className="sk-body text-sk-muted">
        Your numbers appear here after your first full month: how many {plural(word)} came from your ads, what each one cost, and how
        much you spent.
      </p>
    )
  }
  const [latest, previous] = months
  const prevName = previous ? monthName(previous.month).split(" ")[0] : ""
  const cpl = costPerLead(latest)
  const prevCpl = previous ? costPerLead(previous) : undefined
  return (
    <div className="flex flex-col gap-4">
      <p className="sk-label text-sk-muted">{monthName(latest.month)}</p>
      <div className="grid gap-2 min-[810px]:grid-cols-3">
        <Tile
          label={cap(plural(word))}
          value={String(latest.leads)}
          explain={`${cap(plural(word))} that came from your ads.`}
          change={previous ? trend(latest.leads, previous.leads, false, prevName) : undefined}
        />
        <Tile
          label={`Cost per ${word}`}
          value={cpl ? nzd(cpl) : "–"}
          explain={`What you paid Google, on average, for each ${word}.`}
          change={cpl && prevCpl ? trend(cpl, prevCpl, true, prevName) : undefined}
        />
        <Tile label="Ad spend" value={nzd(latest.spend)} explain="Paid straight to Google for your ads." />
      </div>
      {latest.note ? (
        <p className="sk-body rounded-sk-panel bg-sk-note px-5 py-4">
          <span className="font-semibold">Note: </span>
          {latest.note}
        </p>
      ) : null}
      {months.length > 1 ? (
        <Collapsible title="Every month" summary={`${months.length} months so far`} size="item" className="bg-sk-bg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left">
              <caption className="sr-only">Results by month</caption>
              <thead>
                <tr className="sk-label text-sk-muted">
                  <th className="pr-4 pb-3 align-bottom leading-[1.35] font-medium">Month</th>
                  <th className="pr-4 pb-3 align-bottom leading-[1.35] font-medium">{cap(plural(word))}</th>
                  <th className="pr-4 pb-3 align-bottom leading-[1.35] font-medium">Cost per {word}</th>
                  <th className="pr-4 pb-3 align-bottom leading-[1.35] font-medium">Ad spend</th>
                </tr>
              </thead>
              <tbody className="sk-body tabular-nums">
                {months.map((m) => {
                  const c = costPerLead(m)
                  return (
                    <tr key={m.month} className="border-t border-sk-line">
                      <td className="py-3 pr-4">{monthName(m.month)}</td>
                      <td className="py-3 pr-4">{m.leads}</td>
                      <td className="py-3 pr-4">{c ? nzd(c) : "–"}</td>
                      <td className="py-3">{nzd(m.spend)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Collapsible>
      ) : null}
    </div>
  )
}

function Audit({ client }: { client: AdsClient }) {
  const a = client.audit
  if (!a?.publishedAt) {
    return (
      <p className="sk-body text-sk-muted">
        I&apos;m going through your account now. You&apos;ll see what&apos;s going well and what I&apos;m fixing here, and I&apos;ll
        email you when it&apos;s ready.
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-8">
      <p className="sk-body-l max-w-[820px]">{a.summary}</p>

      {a.wins.length ? (
        <div className="flex flex-col gap-3">
          <h3 className="sk-label text-sk-muted">Going well</h3>
          <ul className="grid gap-2 min-[810px]:grid-cols-2">
            {a.wins.map((w, i) => (
              <li key={i} className="sk-body flex gap-3 rounded-sk-panel bg-sk-bg p-4 wrap-anywhere">
                <CheckCircle className="mt-0.5 size-5 shrink-0 text-[#1f7a3d]" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {a.findings.length ? (
        <div className="flex flex-col gap-3">
          <h3 className="sk-label text-sk-muted">What I&apos;m fixing</h3>
          <ul className="flex flex-col gap-2">
            {a.findings.map((f) => (
              <li key={f.id}>
                <Collapsible title={f.title} badge={<StatusTag status={f.status} />} size="item" className="bg-sk-bg">
                  <dl className="grid gap-4 min-[810px]:grid-cols-2">
                    {f.meaning ? (
                      <div className="flex flex-col gap-1">
                        <dt className="sk-label text-[12px] text-sk-muted">Why it matters</dt>
                        <dd className="sk-body">{f.meaning}</dd>
                      </div>
                    ) : null}
                    {f.action ? (
                      <div className="flex flex-col gap-1">
                        <dt className="sk-label text-[12px] text-sk-muted">{f.status === "fixed" ? "What I did" : f.status === "yours" ? "What to do" : "What I'm doing"}</dt>
                        <dd className="sk-body">{f.action}</dd>
                      </div>
                    ) : null}
                  </dl>
                </Collapsible>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="sk-small text-sk-muted">Check-up done {dayLabel(a.publishedAt.slice(0, 10))}</p>
    </div>
  )
}

function auditSummary(client: AdsClient) {
  if (!client.audit?.publishedAt) return "In progress"
  const f = client.audit.findings
  const fixed = f.filter((x) => x.status === "fixed").length
  const doing = f.filter((x) => x.status === "doing").length
  const next = f.filter((x) => x.status === "next").length
  const yours = f.filter((x) => x.status === "yours").length
  return (
    [fixed && `${fixed} fixed`, doing && `${doing} in progress`, next && `${next} up next`, yours && `${yours} for you`].filter(Boolean).join(" · ") ||
    "Done"
  )
}

const glossary = (word: string): [string, string][] => [
  [cap(plural(word)), `Each time someone who clicked your ad goes on to make a ${word}. Google counts these so it can find more people like them.`],
  [`Cost per ${word}`, `Your ad spend divided by the number of ${plural(word)}. Lower is better.`],
  ["Ad spend", "What Google charged for your ads. You only pay when someone clicks."],
  ["Click", "Someone tapping your ad and landing on your website."],
  ["Keywords", "The searches you want your ads to show for."],
  ["Negative keywords", "Searches you don't want to pay for, because those people aren't looking for what you sell."],
]

export function ClientDashboard({
  client,
  sample = false,
  adminView = false,
}: {
  client: AdsClient
  sample?: boolean
  /** Karan, signed in to the admin, looking at a client's page. */
  adminView?: boolean
}) {
  const first = firstName(client.client.name)
  const word = leadWordOf(client)
  const latest = sortedMonths(client)[0]
  const updates = sortedUpdates(client).map((u) => ({
    id: u.id,
    date: u.date,
    dateLabel: dayLabel(u.date),
    monthLabel: monthName(u.date.slice(0, 7)),
    category: u.category,
    categoryLabel: UPDATE_CATEGORIES[u.category] ?? "Other",
    title: u.title,
    detail: u.detail,
  }))
  const lastChange = updates[0]
  // A draft report shows only to Karan. With a report, it leads and the older sections start closed.
  const report = client.report && (client.report.publishedAt || adminView) ? client.report : undefined

  return (
    <div className="sk-container pt-[124px] pb-16 min-[810px]:pt-[150px]">
      {sample ? (
        <p role="note" className="sk-body mb-8 max-w-[760px] rounded-sk-panel bg-sk-note px-5 py-4">
          This is a sample dashboard with a made-up business and numbers, to show what Google Ads clients see.
        </p>
      ) : null}
      {adminView ? (
        <p role="note" className="sk-body mb-8 max-w-[760px] rounded-sk-panel bg-sk-note px-5 py-4">
          You&apos;re signed in as admin, so you can see this page. {first} sees the same page, without this note.{" "}
          <a href={`/admin/clients/${encodeURIComponent(client.id)}`} className="underline underline-offset-4">
            Back to admin
          </a>
        </p>
      ) : null}

      {report && !report.publishedAt ? (
        <p role="note" className="sk-body mb-8 max-w-[760px] rounded-sk-panel bg-sk-note px-5 py-4">
          The report below is a draft. {first} can&apos;t see it until you publish it from the Report tab.
        </p>
      ) : null}

      {report ? (
        <ReportView report={report} business={client.client.business} />
      ) : (
        <div className="flex flex-col gap-5">
          <BracketLabel>Google Ads · {client.client.business}</BracketLabel>
          <h1 className="sk-h2 max-w-[1000px]">Hi {first}, here&apos;s how your ads are going</h1>
          {client.headline ? <p className="sk-lead max-w-[820px]">{client.headline}</p> : null}
          {client.goal ? (
            <p className="sk-body text-sk-muted">
              Your goal: <span className="text-sk-ink">{client.goal}</span>
            </p>
          ) : null}
        </div>
      )}

      <div className={cn("flex flex-col gap-2", report ? "mt-14" : "mt-10")}>
        {report ? <h2 className="sk-h3 mb-3">Everything else</h2> : null}
        <Stages client={client} />

        <Collapsible
          title={report ? "Month by month" : "Your results"}
          summary={
            latest
              ? `${monthName(latest.month)}: ${latest.leads} ${plural(word, latest.leads)} from ${nzd(latest.spend)} of ads`
              : "After your first full month"
          }
          defaultOpen={!report}
        >
          <Results client={client} />
        </Collapsible>

        <Collapsible title="Account check-up" summary={auditSummary(client)} defaultOpen={!report}>
          <Audit client={client} />
        </Collapsible>

        <Collapsible
          title="What I've done"
          summary={lastChange ? `${updates.length} change${updates.length === 1 ? "" : "s"} so far, latest ${lastChange.dateLabel}` : "Nothing yet"}
        >
          <ChangesTimeline items={updates} />
        </Collapsible>

        <Collapsible title="What's included" summary={`Google Ads management, ${nzd(client.fee)} a month`}>
          <ul className="flex flex-col gap-3">
            {client.scope.map((s, i) => (
              <li key={i} className="sk-body flex gap-3 wrap-anywhere">
                <CheckCircle className="mt-0.5 size-5 shrink-0 text-sk-ink" />
                {s}
              </li>
            ))}
          </ul>
          <p className="sk-small mt-4 text-sk-muted">
            {AD_SPEND_NOTE} Started {dayLabel(client.startDate)}.
          </p>
        </Collapsible>

        <Collapsible title="What the words mean" summary="Plain answers to the terms on this page">
          <dl className="grid gap-5 min-[810px]:grid-cols-2">
            {glossary(word).map(([t, d]) => (
              <div key={t} className="flex flex-col gap-1">
                <dt className="sk-body font-semibold">{t}</dt>
                <dd className="sk-body text-sk-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </Collapsible>

        <div className="flex flex-col gap-3 rounded-sk-card bg-sk-ink px-6 py-6 text-sk-paper min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between min-[810px]:px-8">
          <div className="flex flex-col gap-1">
            <p className="sk-h6">Questions about anything here?</p>
            <p className="sk-body text-sk-muted-dark">Reply to any of my emails, or get in touch.</p>
          </div>
          <div className="flex flex-col items-start min-[810px]:items-end">
            <a href={v4Contact.mailto} className="sk-body inline-flex min-h-11 items-center underline underline-offset-4">
              {v4Contact.email}
            </a>
            <a href={v4Contact.tel} className="sk-body inline-flex min-h-11 items-center underline underline-offset-4">
              {v4Contact.phone}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Shown instead of a dashboard when the browser hasn't opened it from the client's private link. */
export function DashboardLinkNeeded() {
  return (
    <div className="sk-container pt-[124px] pb-24 min-[810px]:pt-[150px]">
      <div className="flex max-w-[760px] flex-col gap-5">
        <BracketLabel>Google Ads dashboard</BracketLabel>
        <h1 className="sk-h2">This dashboard opens from your private link</h1>
        <p className="sk-lead">
          Use the &ldquo;Open your dashboard&rdquo; button in your welcome email from Scalr. After that, this browser remembers
          it and you can come straight back to this page.
        </p>
        <p className="sk-body text-sk-muted">
          Can&apos;t find the email? Get in touch and I&apos;ll send it again:{" "}
          <a href={v4Contact.mailto} className="text-sk-ink underline underline-offset-4">
            {v4Contact.email}
          </a>
        </p>
      </div>
    </div>
  )
}
