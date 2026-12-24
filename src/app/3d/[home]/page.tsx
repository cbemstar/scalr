/**
 * /3d/<home> — one sample home filling the window: what a client shares, prints as a QR code or puts
 * on their own website with an iframe. Choices travel in the address (?look=…&view=…).
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { HomeStudio } from "@/components/v4/renders/interactive-3d/studio"
import { homeDesigns } from "@/content/v4/homes-3d"
import { show3d } from "@/lib/v4/flags"

type Props = { params: Promise<{ home: string }> }

export const dynamicParams = false
export const generateStaticParams = () => homeDesigns.map((h) => ({ home: h.id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { home: id } = await params
  const home = homeDesigns.find((h) => h.id === id)
  if (!home) return {}
  return {
    title: { absolute: `${home.label} in 3D` },
    description: home.scenes[0].modelAlt,
    alternates: { canonical: `/3d/${home.id}` },
    robots: { index: false, follow: false },
    openGraph: { title: `${home.label} in 3D`, description: home.summary, url: `/3d/${home.id}`, images: [{ url: home.poster, width: 720, height: 540 }] },
  }
}

export default async function Home3dPage({ params }: Props) {
  const { home: id } = await params
  const home = homeDesigns.find((h) => h.id === id)
  if (!show3d || !home) notFound()
  return (
    <main>
      <h1 className="sr-only">{home.label}</h1>
      <HomeStudio fill only={home.id} />
    </main>
  )
}
