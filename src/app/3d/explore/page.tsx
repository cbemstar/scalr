/**
 * /3d/explore — a sample home filling the window: watch it go up, walk from room to room, pull it
 * apart and change its finishes. The page itself is packed in public/v4/explore-home. It doesn't exist
 * where it's switched off (EXPLORE_HOME_LIVE in next.config.ts).
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { exploreHomeUrl, showExplore } from "@/lib/v4/flags"

export const metadata: Metadata = {
  title: { absolute: "Walk through a home before it’s built" },
  description: "Watch a sample home go up, walk from room to room, pull it apart and change its finishes.",
  alternates: { canonical: "/3d/explore" },
  robots: { index: false, follow: false },
}

export default function ExploreHomePage() {
  if (!showExplore) notFound()
  return (
    <main>
      <h1 className="sr-only">Walk through a home before it’s built</h1>
      <iframe src={exploreHomeUrl} title="A sample home you can walk through and change" allow="clipboard-write; fullscreen" className="fixed inset-0 size-full border-0" />
    </main>
  )
}
