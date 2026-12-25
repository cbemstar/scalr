/** /admin — everything that needs Karan, from both halves of the business, most urgent first. */
import { CircleCheck } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { NavCounts } from "@/components/admin/counts"
import { Empty, PageHead, ReadProblem, StorageOff } from "@/components/admin/ui"
import { clientRow } from "@/lib/v4/admin-clients"
import { adminClients, adminJobs } from "@/lib/v4/admin-data"
import { jobRow, needsYou, paidThisMonth, stillToCollect } from "@/lib/v4/admin-jobs"
import { requireAdmin } from "@/lib/v4/admin-page"
import { nzd } from "@/lib/v4/clients"
import { blobConfigured, formatNzd } from "@/lib/v4/renders"

export const metadata: Metadata = { title: "Today" }

type Item = { href: string; title: string; kind: string; next: string; when: string; urgent: boolean }

function Queue({ items, label }: { items: Item[]; label: string }) {
  return (
    <ul className="ad-queue" aria-label={label}>
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href}>
            <span className="min-w-0">
              <b>{i.title}</b>
              <span className="ad-muted ad-small">{i.kind}</span>
            </span>
            <span className={i.urgent ? "max-[809px]:col-span-2 max-[809px]:row-start-2 font-semibold" : "ad-muted max-[809px]:col-span-2 max-[809px]:row-start-2"}>
              {i.next}
            </span>
            <span className="ad-muted ad-small">{i.when}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default async function TodayPage() {
  await requireAdmin("/admin")
  const [jobs, clients] = await Promise.all([adminJobs(), adminClients()])
  const jobRows = jobs.items.map(jobRow)
  const clientRows = clients.items.map(clientRow)

  // Someone waiting on a reply comes first, then the jobs that have waited longest, then clients.
  const urgent = (tone: string) => (tone === "alert" ? 0 : 1)
  const jobItems = jobRows
    .filter((j) => j.view !== "done")
    .sort((a, b) => urgent(a.next.tone) - urgent(b.next.tone) || a.updatedAt.localeCompare(b.updatedAt))
    .map((j) => ({
      href: `/admin/renders/${j.id}`,
      title: j.title,
      kind: `Render job, ${j.pack}`,
      next: j.next.text,
      when: j.updated,
      urgent: j.view === "needs",
    }))
  const clientItems = clientRows
    .filter((c) => needsYou(c.next.tone))
    .map((c) => ({ href: `/admin/clients/${c.id}`, title: c.title, kind: "Google Ads client", next: c.next.text, when: "", urgent: true }))

  const needs = [...jobItems.filter((i) => i.urgent), ...clientItems]
  const waiting = jobItems.filter((i) => !i.urgent)
  const month = paidThisMonth(jobs.items)
  const jobNeeds = needs.length - clientItems.length

  return (
    <div className="ad-page">
      <NavCounts renders={jobNeeds} clients={clientItems.length} />
      <PageHead
        title={needs.length ? `${needs.length} thing${needs.length === 1 ? "" : "s"} need${needs.length === 1 ? "s" : ""} you` : "You're all caught up"}
      />
      {blobConfigured() ? null : <StorageOff />}
      <ReadProblem failed={jobs.failed} what="render job" />
      <ReadProblem failed={clients.failed} what="client" />

      <section aria-label="Needs you">
        {needs.length ? (
          <Queue items={needs} label="Needs you" />
        ) : (
          <div className="ad-tablecard">
            <Empty icon={CircleCheck} title="Nothing needs you right now">
              New orders, comments and client steps show up here by themselves.
            </Empty>
          </div>
        )}
      </section>

      <section className="ad-figures" aria-label="Money">
        <Link href="/admin/renders?view=done" className="ad-figure">
          <span className="ad-muted">Renders paid this month</span>
          <span>
            <b>{formatNzd(month.live)}</b>
            {month.test ? <span className="ad-muted ad-small">plus {formatNzd(month.test)} in tests</span> : null}
          </span>
        </Link>
        <Link href="/admin/renders?view=waiting" className="ad-figure">
          <span className="ad-muted">Renders still to collect</span>
          <b>{formatNzd(stillToCollect(jobs.items))}</b>
        </Link>
        <Link href="/admin/renders?view=waiting" className="ad-figure">
          <span className="ad-muted">Jobs with the client</span>
          <b>{waiting.length}</b>
        </Link>
        <Link href="/admin/clients?view=all" className="ad-figure">
          <span className="ad-muted">Google Ads fees a month</span>
          <b>{nzd(clients.items.reduce((sum, c) => sum + c.fee, 0))}</b>
        </Link>
      </section>

      {waiting.length ? (
        <section className="ad-stack">
          <h2 className="ad-h2">Waiting on clients</h2>
          <Queue items={waiting.slice(0, 8)} label="Waiting on clients" />
          {waiting.length > 8 ? (
            <Link href="/admin/renders?view=waiting" className="ad-btn ad-btn--line w-fit">
              See all {waiting.length}
            </Link>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
