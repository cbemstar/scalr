/** /admin/clients — Google Ads clients, and adding or importing one. */
import type { Metadata } from "next"

import { AddClient } from "@/components/admin/add-client"
import { ClientsTable } from "@/components/admin/clients-table"
import { NavCounts } from "@/components/admin/counts"
import { PageHead, ReadProblem, StorageOff } from "@/components/admin/ui"
import { clientRow } from "@/lib/v4/admin-clients"
import { adminClients } from "@/lib/v4/admin-data"
import { needsYou } from "@/lib/v4/admin-jobs"
import { one, requireAdmin } from "@/lib/v4/admin-page"
import { nzd } from "@/lib/v4/clients"
import { blobConfigured } from "@/lib/v4/renders"

export const metadata: Metadata = { title: "Clients" }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ClientsPage({ searchParams }: Props) {
  await requireAdmin("/admin/clients")
  const params = await searchParams
  const clients = await adminClients()
  const rows = clients.items.map(clientRow)
  rows.sort((a, b) => Number(needsYou(b.next.tone)) - Number(needsYou(a.next.tone)))
  const needs = rows.filter((r) => needsYou(r.next.tone)).length
  const asked = one(params.view)
  const view = ["needs", "ok", "all"].includes(asked) ? asked : "all"

  return (
    <div className="ad-page">
      <NavCounts clients={needs} />
      <PageHead
        title="Google Ads clients"
        sub={
          <>
            <span>
              <b className="ad-num text-sk-ink">{rows.length}</b> client{rows.length === 1 ? "" : "s"}
            </span>
            <span>
              <b className="ad-num text-sk-ink">{nzd(clients.items.reduce((sum, c) => sum + c.fee, 0))}</b> in monthly fees
            </span>
            {process.env.VERCEL_ENV === "production" ? null : (
              <a href="/clients/sample" className="ad-link">
                Sample dashboard
              </a>
            )}
          </>
        }
      >
        <AddClient key={one(params.add)} open={one(params.add) === "1"} />
      </PageHead>
      {blobConfigured() ? null : <StorageOff />}
      <ReadProblem failed={clients.failed} what="client" />
      <ClientsTable rows={rows} view={view} query={one(params.q).slice(0, 100)} />
    </div>
  )
}
