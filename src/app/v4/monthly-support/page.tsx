/**
 * /v4/monthly-support — “Monthly AI & marketing support”, the flagship monthly offer. All copy comes from
 * src/content/v4/engine.ts (reasoning: docs/growth/offer.md). The layout adds the shared
 * contact block and footer after the final CTA.
 */
import type { Metadata } from "next"

import { EngineCompare } from "@/components/v4/engine/compare"
import { EngineDiagram } from "@/components/v4/engine/diagram"
import { EngineFaq } from "@/components/v4/engine/faq"
import { EngineFinalCta } from "@/components/v4/engine/final-cta"
import { EngineFit } from "@/components/v4/engine/fit"
import { EngineGuarantees } from "@/components/v4/engine/guarantees"
import { EngineHero } from "@/components/v4/engine/hero"
import { EngineModules } from "@/components/v4/engine/modules"
import { EnginePain } from "@/components/v4/engine/pain"
import { EngineProof } from "@/components/v4/engine/proof"
import { EngineTiers } from "@/components/v4/engine/tiers"
import { EngineTimeline } from "@/components/v4/engine/timeline"
import { engineHero } from "@/content/v4/engine"
import { v4Routes } from "@/content/v4/site"
import { pageMeta } from "@/lib/v4/page-meta"

export const metadata: Metadata = pageMeta({
  title: "Monthly AI & marketing support for small businesses — Scalr",
  description: engineHero.lead,
  path: v4Routes.monthlySupport,
})

export default function V4MonthlySupportPage() {
  return (
    <>
      <EngineHero />
      <EnginePain />
      <EngineDiagram />
      <EngineModules />
      <EngineTimeline />
      <EngineProof />
      <EngineCompare />
      <EngineTiers />
      <EngineGuarantees />
      <EngineFit />
      <EngineFaq />
      <EngineFinalCta />
    </>
  )
}
