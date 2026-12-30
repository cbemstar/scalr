/**
 * /clients/<id> — a Google Ads client's private dashboard. Not indexed; without the client's key
 * cookie (set by the emailed link, /api/clients/open) it shows how to open it, unless Karan is
 * signed in to the admin. /clients/sample shows a made-up
 * client on previews and locally (not on the live site), to check the design without real data.
 */
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { ClientDashboard, DashboardLinkNeeded } from "@/components/v4/clients/dashboard"
import { isAdminCookies } from "@/lib/v4/admin-auth"
import { dashboardCookie, loadClient, SAMPLE_CLIENT } from "@/lib/v4/clients"
import { SAMPLE_REPORT } from "@/lib/v4/client-report"
import { safeEqual } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Your Google Ads dashboard | Scalr" },
  robots: { index: false, follow: false },
}

const filler = (n: number) => "Made-up words to fill the space a real sentence would take on a phone, repeated until long enough. ".repeat(3).slice(0, n).trim()
const LONG_REPORT = {
  ...SAMPLE_REPORT,
  title: filler(76),
  intro: filler(191),
  stats: [
    { value: "210", label: "clicks on the ads" },
    { value: "$300.00", label: "spent on ads" },
    { value: "$1.43", label: "average cost of a click" },
    { value: "0", label: "bookings from an ad click" },
  ],
  takeaway: filler(79),
  sections: SAMPLE_REPORT.sections.map((x, i) => ({
    ...x,
    intro: i < 2 ? filler(85) : "",
    chart: x.chart && { ...x.chart, rows: x.chart.rows.map((r, j) => ({ ...r, label: ["Google Ads", "Made-up source with a long name (like this one)", "A longer made-up source with its name", "Social media"][j] })) },
    table: x.table && {
      columns: i === 1 ? ["", "10 to 18 Dec", "19 to 27 Dec"] : x.table.columns,
      rows: [[filler(60), i === 1 ? "1,750" : "49", i === 1 ? "2,250" : "$65.00"], [filler(41), "2", i === 1 ? "3" : "$2.00"], ...x.table.rows],
    },
    items: i === 2 ? [] : [{ title: filler(44), text: filler(234) }, { title: "Short", text: filler(37) }],
  })),
}

type Props = { params: Promise<{ id: string }> }

export default async function ClientDashboardPage({ params }: Props) {
  const { id } = await params
  // Temporary, removed before review ends: the sample at phone width, with text as long as a real report's.
  if ((id === "sample-long" || id === "sample-phone") && process.env.VERCEL_ENV !== "production") {
    if (id === "sample-long") return <ClientDashboard client={{ ...SAMPLE_CLIENT, report: LONG_REPORT }} sample />
    return (
      <div className="flex items-start gap-6 p-6">
        <iframe title="sample390" src="/clients/sample" width={390} height={5200} />
        <iframe title="long390" src="/clients/sample-long" width={390} height={7600} />
        <iframe title="long320" src="/clients/sample-long" width={320} height={8600} />
      </div>
    )
  }
  // The made-up sample is for checking the design on previews and locally, never on the live site.
  if (id === "sample") {
    if (process.env.VERCEL_ENV === "production") notFound()
    return <ClientDashboard client={SAMPLE_CLIENT} sample />
  }
  const jar = await cookies()
  const key = jar.get(dashboardCookie(id))?.value || ""
  const client = await loadClient(id)
  // Karan, signed in to the admin, can open any client's page without their link, and sees a draft report too.
  if (client && isAdminCookies((name) => jar.get(name)?.value || "")) return <ClientDashboard client={client} adminView />
  if (client && safeEqual(key, client.key)) return <ClientDashboard client={client} />
  // Anyone else gets a plain page that says how to open it, never whether this client exists.
  return <DashboardLinkNeeded />
}
