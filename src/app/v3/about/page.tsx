import type { Metadata } from "next"

import { AboutHero } from "@/components/v3/about/hero"
import { AboutIntro } from "@/components/v3/about/intro"
import { AboutTeam } from "@/components/v3/about/team"
import { aboutMeta } from "@/content/v3/about"
import { v3Routes } from "@/content/v3/site"

// robots (noindex) is inherited from the v3 layout.
export const metadata: Metadata = {
  title: aboutMeta.title,
  description: aboutMeta.description,
  alternates: { canonical: v3Routes.about },
}

export default function V3AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutIntro />
      <AboutTeam />
    </>
  )
}
