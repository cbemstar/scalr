/** /admin/renders — every render job. */
import type { Metadata } from "next"

import { NavCounts } from "@/components/admin/counts"
import { RendersTable } from "@/components/admin/renders-table"
import { Badge, PageHead, ReadProblem, StorageOff } from "@/components/admin/ui"
import { adminJobs } from "@/lib/v4/admin-data"
import { jobRow, paidThisMonth, stillToCollect } from "@/lib/v4/admin-jobs"
import { one, requireAdmin } from "@/lib/v4/admin-page"
import { stripeConfigured, stripeTestMode } from "@/lib/v4/render-stripe"
import { blobConfigured, formatNzd } from "@/lib/v4/renders"

export const metadata: Metadata = { title: "Renders" }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function RendersPage({ searchParams }: Props) {
  await requireAdmin("/admin/renders")
  const params = await searchParams
  const jobs = await adminJobs()
  const rows = jobs.items
    .map(jobRow)
    .sort((a, b) => Number(b.view === "needs") - Number(a.view === "needs") || b.updatedAt.localeCompare(a.updatedAt))
  const needs = rows.filter((r) => r.view === "needs").length
  const query = one(params.q).slice(0, 100)
  const asked = one(params.view)
  const view = ["needs", "waiting", "done", "all"].includes(asked) ? asked : needs && !query ? "needs" : "all"
  const month = paidThisMonth(jobs.items)

  return (
    <div className="ad-page">
      <NavCounts renders={needs} />
      <PageHead
        title="Renders"
        sub={
          <>
            <span>
              Paid this month <b className="ad-num text-sk-ink">{formatNzd(month.live)}</b>
              {month.test ? ` plus ${formatNzd(month.test)} in tests` : ""}
            </span>
            <span>
              Still to collect <b className="ad-num text-sk-ink">{formatNzd(stillToCollect(jobs.items))}</b>
            </span>
            {stripeConfigured() ? (
              stripeTestMode() ? (
                <Badge tone="work">Stripe is in test mode</Badge>
              ) : (
                <Badge tone="done">Stripe is live</Badge>
              )
            ) : (
              <Badge tone="alert">Stripe isn&apos;t set up</Badge>
            )}
          </>
        }
      />
      {blobConfigured() ? null : <StorageOff />}
      <ReadProblem failed={jobs.failed} what="render job" />
      <RendersTable rows={rows} view={view} query={query} />
      {jobs.older ? <p className="ad-muted ad-small">Showing the newest 200 jobs. {jobs.older} older ones are still in storage.</p> : null}
    </div>
  )
}
