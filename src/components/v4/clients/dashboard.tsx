/**
 * A Google Ads client's dashboard: where the work is up to, results by month, the audit, every
 * change logged, and what the monthly fee covers. Server component; only the timeline's filter
 * runs in the browser.
 */
import { BracketLabel } from "@/components/v4/section-intro"
import { ChangesTimeline } from "@/components/v4/clients/changes-timeline"
import { v4Contact } from "@/content/v4/site"
import {
  AD_SPEND_NOTE,
  CLIENT_STAGES,
  costPerLead,
  dayLabel,
  monthName,
  nzd,
  sortedMonths,
  sortedUpdates,
  UPDATE_CATEGORIES,
  type AdsClient,
} from "@/lib/v4/clients"
import { firstName } from "@/lib/v4/renders"
import { cn } from "@/lib/utils"

function Section({ id, label, title, children }: { id: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="mt-16 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <BracketLabel>{label}</BracketLabel>
        <h2 id={`${id}-title`} className="sk-h4">
          {title}
        </h2>
      </div>
      {children}
    </section>
  )
}

function Stages({ client }: { client: AdsClient }) {
  const current = CLIENT_STAGES.findIndex((s) => s.id === client.stage)
  return (
    <ol className="mt-10 grid gap-2 min-[810px]:grid-cols-4" aria-label="Where your service is up to">
      {CLIENT_STAGES.map((s, i) => {
        const done = i < current
        const now = i === current
        return (
          <li
            key={s.id}
            aria-current={now ? "step" : undefined}
            className={cn(
              "flex flex-col gap-2 rounded-sk-panel p-5",
              now ? "bg-sk-ink text-sk-paper" : "bg-sk-surface",
              !done && !now && "text-sk-muted"
            )}
          >
            <span className="sk-label flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-6 items-center justify-center rounded-full text-[11px]",
                  done ? "bg-[#1f7a3d] text-white" : now ? "bg-white text-sk-ink" : "bg-sk-bg"
                )}
              >
                {done ? "✓" : i + 1}
              </span>
              {s.label}
              <span className="sr-only">{done ? " (done)" : now ? " (now)" : " (next)"}</span>
            </span>
            <span className={cn("sk-small", now ? "text-sk-muted-dark" : "text-sk-muted")}>{s.detail}</span>
          </li>
        )
      })}
    </ol>
  )
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-sk-panel bg-sk-surface p-5">
      <span className="sk-label text-sk-muted">{label}</span>
      <span className="sk-stat">{value}</span>
      {sub ? <span className="sk-small text-sk-muted">{sub}</span> : null}
    </div>
  )
}

function Results({ client }: { client: AdsClient }) {
  const months = sortedMonths(client)
  if (months.length === 0) {
    return (
      <p className="sk-body rounded-sk-panel bg-sk-surface px-5 py-4 text-sk-muted">
        Your leads, cost per lead and ad spend appear here after your first full month.
      </p>
    )
  }
  const [latest, previous] = months
  const cpl = costPerLead(latest)
  const prevCpl = previous ? costPerLead(previous) : undefined
  const change = (a: number, b: number | undefined) =>
    b === undefined || b === 0 ? undefined : `${a >= b ? "Up" : "Down"} ${Math.abs(Math.round(((a - b) / b) * 100))}% on ${monthName(previous!.month).split(" ")[0]}`
  const maxLeads = Math.max(...months.map((m) => m.leads), 1)
  return (
    <div className="flex flex-col gap-4">
      <p className="sk-label text-sk-muted">{monthName(latest.month)}</p>
      <div className="grid grid-cols-2 gap-2 min-[810px]:grid-cols-4">
        <Tile label="Leads" value={String(latest.leads)} sub={previous ? change(latest.leads, previous.leads) : undefined} />
        <Tile label="Cost per lead" value={cpl ? nzd(cpl) : "–"} sub={cpl && prevCpl ? change(cpl, prevCpl) : undefined} />
        <Tile label="Ad spend" value={nzd(latest.spend)} />
        <Tile label="Clicks" value={latest.clicks.toLocaleString("en-NZ")} />
      </div>
      {latest.note ? <p className="sk-body rounded-sk-panel bg-sk-note px-5 py-4">{latest.note}</p> : null}
      {months.length > 1 ? (
        <div className="overflow-x-auto rounded-sk-panel bg-sk-surface p-5">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <caption className="sr-only">Results by month</caption>
            <thead>
              <tr className="sk-label text-sk-muted">
                <th className="pb-3 font-medium">Month</th>
                <th className="pb-3 font-medium">Leads</th>
                <th className="pb-3 font-medium">Cost per lead</th>
                <th className="pb-3 font-medium">Ad spend</th>
                <th className="pb-3 font-medium">Clicks</th>
              </tr>
            </thead>
            <tbody className="sk-body tabular-nums">
              {months.map((m) => {
                const c = costPerLead(m)
                return (
                  <tr key={m.month} className="border-t border-sk-line">
                    <td className="py-3 pr-4">{monthName(m.month)}</td>
                    <td className="py-3 pr-4">
                      <span className="flex items-center gap-3">
                        <span className="w-8">{m.leads}</span>
                        <span aria-hidden="true" className="h-2 rounded-full bg-sk-accent" style={{ width: `${Math.max((m.leads / maxLeads) * 120, 2)}px` }} />
                      </span>
                    </td>
                    <td className="py-3 pr-4">{c ? nzd(c) : "–"}</td>
                    <td className="py-3 pr-4">{nzd(m.spend)}</td>
                    <td className="py-3">{m.clicks.toLocaleString("en-NZ")}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : null}
      <p className="sk-small text-sk-muted">
        Leads are enquiries, calls and bookings that Google Ads counts as conversions. {AD_SPEND_NOTE}
      </p>
    </div>
  )
}

function AuditList({ title, items, tone }: { title: string; items: string[]; tone: "good" | "bad" | "plan" }) {
  const dot = tone === "good" ? "bg-[#1f7a3d]" : tone === "bad" ? "bg-sk-error" : "bg-sk-accent"
  return (
    <div className="flex flex-col gap-4 rounded-sk-panel bg-sk-surface p-6">
      <h3 className="sk-h6">{title}</h3>
      {items.length ? (
        <ul className="flex flex-col gap-3">
          {items.map((t, i) => (
            <li key={i} className="sk-body flex gap-3">
              <span aria-hidden="true" className={cn("mt-[7px] size-2 shrink-0 rounded-full", dot)} />
              {t}
            </li>
          ))}
        </ul>
      ) : (
        <p className="sk-body text-sk-muted">Nothing here.</p>
      )}
    </div>
  )
}

function Audit({ client }: { client: AdsClient }) {
  const a = client.audit
  if (!a?.publishedAt) {
    return (
      <p className="sk-body rounded-sk-panel bg-sk-surface px-5 py-4 text-sk-muted">
        I&apos;m going through your account now. Your audit report, with what&apos;s working, what isn&apos;t and my plan, will appear
        here, and I&apos;ll email you when it&apos;s ready.
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="sk-lead max-w-[900px]">{a.summary}</p>
      <div className="grid gap-2 min-[1000px]:grid-cols-3">
        <AuditList title="What's working" items={a.working} tone="good" />
        <AuditList title="What's not working" items={a.notWorking} tone="bad" />
        <AuditList title="What I'm changing" items={a.plan} tone="plan" />
      </div>
      <p className="sk-small text-sk-muted">Published {dayLabel(a.publishedAt.slice(0, 10))}</p>
    </div>
  )
}

export function ClientDashboard({ client, sample = false }: { client: AdsClient; sample?: boolean }) {
  const first = firstName(client.client.name)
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
  return (
    <div className="sk-container pt-[124px] pb-16 min-[810px]:pt-[150px]">
      {sample ? (
        <p role="note" className="sk-body mb-8 max-w-[760px] rounded-sk-panel bg-sk-note px-5 py-4">
          This is a sample dashboard with a made-up business and numbers, to show what Google Ads clients see.
        </p>
      ) : null}
      <div className="flex flex-col gap-6">
        <BracketLabel>Google Ads · {client.client.business}</BracketLabel>
        <h1 className="sk-h1 max-w-[1000px]">Hi {first}, here&apos;s how your Google Ads are tracking</h1>
        {client.goal ? (
          <p className="sk-lead max-w-[760px] text-sk-muted">
            Your goal: <span className="text-sk-ink">{client.goal}</span>
          </p>
        ) : null}
      </div>

      <Stages client={client} />

      <Section id="results" label="Results" title="Leads and spend by month">
        <Results client={client} />
      </Section>

      <Section id="audit" label="Audit" title="What I found in your account">
        <Audit client={client} />
      </Section>

      <Section id="changes" label="Changes" title="Every change I've made">
        <ChangesTimeline items={updates} />
      </Section>

      <Section id="included" label="Your plan" title={`Google Ads management, ${nzd(client.fee)} a month`}>
        <div className="grid gap-2 min-[1000px]:grid-cols-[1fr_360px]">
          <ul className="flex flex-col gap-3 rounded-sk-panel bg-sk-surface p-6">
            {client.scope.map((s, i) => (
              <li key={i} className="sk-body flex gap-3">
                <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-sk-ink" />
                {s}
              </li>
            ))}
            <li className="sk-small mt-2 text-sk-muted">{AD_SPEND_NOTE}</li>
          </ul>
          <div className="flex flex-col gap-3 rounded-sk-panel bg-sk-ink p-6 text-sk-paper">
            <p className="sk-h6">Questions?</p>
            <p className="sk-body text-sk-muted-dark">Reply to any of my emails, or get in touch directly.</p>
            <a href={v4Contact.mailto} className="sk-body underline underline-offset-4">
              {v4Contact.email}
            </a>
            <a href={v4Contact.tel} className="sk-body underline underline-offset-4">
              {v4Contact.phone}
            </a>
            <p className="sk-small mt-2 text-sk-muted-dark">Started {dayLabel(client.startDate)}</p>
          </div>
        </div>
      </Section>
    </div>
  )
}
