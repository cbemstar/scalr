"use client"

import { Megaphone } from "lucide-react"
import Link from "next/link"

import type { ClientRow } from "@/lib/v4/admin-clients"
import { cn } from "@/lib/utils"

import { DataTable, type Column, type Filter } from "./data-table"
import { Badge } from "./ui"

const needs = (c: ClientRow) => c.next.tone === "act" || c.next.tone === "alert"
const href = (c: ClientRow) => `/admin/clients/${c.id}`
const words = (c: ClientRow) => [c.title, c.person, c.email, c.stage.label].join(" ")

const columns: Column<ClientRow>[] = [
  {
    id: "client",
    label: "Client",
    sort: (c) => c.title.toLowerCase(),
    phone: "full",
    cell: (c) => (
      <div className="ad-who">
        <div>
          <Link href={href(c)}>{c.title}</Link>
          <p className="ad-muted ad-small">{c.person}</p>
        </div>
      </div>
    ),
  },
  {
    id: "next",
    label: "Next step",
    phone: "full",
    cell: (c) => <span className={cn(needs(c) ? "font-semibold" : "ad-muted")}>{c.next.text}</span>,
  },
  { id: "stage", label: "Stage", sort: (c) => c.stage.order, cell: (c) => <Badge tone={c.stage.tone}>{c.stage.label}</Badge> },
  {
    id: "fee",
    label: "Monthly fee",
    sort: (c) => c.fee,
    first: "desc",
    right: true,
    phone: "label",
    cell: (c) => <span className="ad-num font-semibold">{c.feeLabel}</span>,
  },
]

const filters: Filter<ClientRow>[] = [
  { id: "needs", label: "Needs you", test: needs, empty: "Nothing needs you right now" },
  { id: "ok", label: "On track", test: (c) => !needs(c), empty: "Every client has a step waiting on you" },
  { id: "all", label: "All", test: () => true, empty: "No clients yet" },
]

export function ClientsTable({ rows, view, query }: { rows: ClientRow[]; view: string; query: string }) {
  return (
    <DataTable
      rows={rows}
      columns={columns}
      filters={filters}
      filter={view}
      query={query}
      href={href}
      words={words}
      caption="Google Ads clients"
      searchLabel="Search name or email"
      emptyIcon={Megaphone}
      empty={{ title: "No clients yet", text: "Add your first client with the button above. Nothing is sent to them until you press Send." }}
    />
  )
}
