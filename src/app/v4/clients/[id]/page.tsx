/**
 * /clients/<id> — a Google Ads client's private dashboard. Not indexed; without the client's key
 * cookie (set by the emailed link, /api/clients/open) it's a 404. /clients/sample shows a made-up
 * client on previews and locally (not on the live site), to check the design without real data.
 */
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { ClientDashboard } from "@/components/v4/clients/dashboard"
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
  const key = (await cookies()).get(dashboardCookie(id))?.value || ""
  const client = await loadClient(id)
  if (!client || !safeEqual(key, client.key)) notFound()
  return <ClientDashboard client={client} />
}
