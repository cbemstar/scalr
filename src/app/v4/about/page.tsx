/**
 * /v4/about — STORCK About, re-contented for a one-person studio: intro + facts, founder and
 * fact cards, background table, principles, journey. Contact block + footer from the layout.
 */
import type { Metadata } from "next"

import { AboutBackground } from "@/components/v4/about/about-background"
import { AboutDrives } from "@/components/v4/about/about-drives"
import { AboutIntro } from "@/components/v4/about/about-intro"
import { AboutJourney } from "@/components/v4/about/about-journey"
import { AboutPeople } from "@/components/v4/about/about-people"
import { aboutPage } from "@/content/v4/about"
import { v4Routes } from "@/content/v4/site"

export const metadata: Metadata = {
  title: aboutPage.meta.title,
  description: aboutPage.meta.description,
  alternates: { canonical: v4Routes.about },
}

export default function V4AboutPage() {
  return (
    <>
      <AboutIntro />
      <AboutPeople />
      <AboutBackground />
      <AboutDrives />
      <AboutJourney />
    </>
  )
}
