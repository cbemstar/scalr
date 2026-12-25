"use client"

import { Images } from "lucide-react"
import Link from "next/link"

import type { JobRow } from "@/lib/v4/admin-jobs"
import { cn } from "@/lib/utils"

import { DataTable, type Column, type Filter } from "./data-table"
import { Badge } from "./ui"

const href = (j: JobRow) => `/admin/renders/${j.id}`
const words = (j: JobRow) => [j.id, j.title, j.person, j.email, j.pack, j.status.label].join(" ")

const columns: Column<JobRow>[] = [
  {
    id: "client",
    label: "Client",
    sort: (j) => j.title.toLowerCase(),
    phone: "full",
    cell: (j) => (
      <div className="ad-who">
        {j.thumb >= 0 ? (
          // eslint-disable-next-line @next/next/no-img-element -- private, admin-only image
          <img className="ad-thumb" src={`/api/renders/file?job=${j.id}&d=${j.thumb}&w=160`} alt="" width={60} height={42} loading="lazy" />
        ) : (
          <span className="ad-thumb">
            {j.files} {j.files === 1 ? "file" : "files"}
          </span>
        )}
        <div>
          <Link href={href(j)}>{j.title}</Link>
          <p className="ad-muted ad-small">{j.person || j.email}</p>
        </div>
      </div>
    ),
  },
  {
    id: "next",
    label: "Next step",
    phone: "full",
    cell: (j) => <span className={cn(j.view !== "needs" && "ad-muted", j.view === "needs" && "font-semibold")}>{j.next.text}</span>,
  },
  { id: "status", label: "Status", sort: (j) => j.status.label, cell: (j) => <Badge tone={j.status.tone}>{j.status.label}</Badge> },
  { id: "pack", label: "Pack", sort: (j) => j.pack, phone: "hide", cell: (j) => j.pack },
  {
    id: "price",
    label: "Price",
    sort: (j) => j.total,
    first: "desc",
    right: true,
    cell: (j) => (
      <>
        <span className={cn("ad-num", j.total ? "font-semibold" : "ad-muted")}>{j.totalLabel}</span>
        {j.money ? <span className="ad-muted ad-small ad-under"> {j.money.label}</span> : null}
      </>
    ),
  },
  {
    id: "updated",
    label: "Updated",
    sort: (j) => j.updatedAt,
    first: "desc",
    right: true,
    cell: (j) => (
      <span className="ad-muted ad-small whitespace-nowrap" title={j.updatedFull}>
        {j.updated}
      </span>
    ),
  },
]

const filters: Filter<JobRow>[] = [
  { id: "needs", label: "Needs you", test: (j) => j.view === "needs", empty: "Nothing needs you right now" },
  { id: "waiting", label: "With the client", test: (j) => j.view === "waiting", empty: "Nothing is waiting on a client" },
  { id: "done", label: "Finished", test: (j) => j.view === "done", empty: "No finished jobs yet" },
  { id: "all", label: "All", test: () => true, empty: "No jobs yet" },
]

export function RendersTable({ rows, view, query }: { rows: JobRow[]; view: string; query: string }) {
  return (
    <DataTable
      rows={rows}
      columns={columns}
      filters={filters}
      filter={view}
      query={query}
      href={href}
      words={words}
      caption="Render jobs"
      searchLabel="Search name, email or job"
      emptyIcon={Images}
      empty={{ title: "No jobs yet", text: "A job appears here as soon as someone sends their plans from scalr.co.nz/renders." }}
    />
  )
}
