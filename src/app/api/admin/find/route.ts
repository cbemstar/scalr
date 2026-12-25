/** The list behind the admin's search: every job and client, with nothing secret in it. */
import { NextResponse } from "next/server"

import { isAdmin } from "@/lib/v4/admin-auth"
import { clientRow } from "@/lib/v4/admin-clients"
import { adminClients, adminJobs } from "@/lib/v4/admin-data"
import { jobRow } from "@/lib/v4/admin-jobs"

export const dynamic = "force-dynamic"

export type FindItem = { href: string; title: string; detail: string; kind: string; words: string }

export async function GET(request: Request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const [jobs, clients] = await Promise.all([adminJobs(), adminClients()])
  const items: FindItem[] = [
    ...jobs.items.map(jobRow).map((j) => ({
      href: `/admin/renders/${j.id}`,
      title: j.title,
      detail: [j.pack, j.status.label].join(", "),
      kind: "Job",
      words: [j.id, j.person, j.email].join(" "),
    })),
    ...clients.items.map(clientRow).map((c) => ({
      href: `/admin/clients/${c.id}`,
      title: c.title,
      detail: [c.stage.label, c.person].filter(Boolean).join(", "),
      kind: "Client",
      words: c.email,
    })),
  ]
  return NextResponse.json(items, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } })
}
