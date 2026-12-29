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
import { safeEqual } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Your Google Ads dashboard | Scalr" },
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ id: string }> }

export default async function ClientDashboardPage({ params }: Props) {
  const { id } = await params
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
