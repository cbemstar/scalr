/**
 * /v4 — Scalr home in the STORCK layout. Sections follow STORCK's order (spec §a, Home);
 * the shared contact block and footer come from the v4 layout.
 */
import { About } from "@/components/v4/home/about"
import { Blog } from "@/components/v4/home/blog"
import { Engage } from "@/components/v4/home/engage"
import { EnginePromo } from "@/components/v4/home/engine-promo"
import { Faq } from "@/components/v4/home/faq"
import { Interactive3d } from "@/components/v4/home/interactive-3d"
import { Hero } from "@/components/v4/home/hero"
import { HowItWorks } from "@/components/v4/home/how-it-works"
import { Services } from "@/components/v4/home/services"
import { Strengths } from "@/components/v4/home/strengths"
import { Team } from "@/components/v4/home/team"
import { Testimonials } from "@/components/v4/home/testimonials"
import { Tools } from "@/components/v4/home/tools"
import { Work } from "@/components/v4/home/work"
import { show3d } from "@/lib/v4/flags"

// Re-checked hourly so the Blog section picks up articles on their publish date.
export const revalidate = 3600

export default function V4HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Tools />
      <Work />
      <Services />
      {show3d ? <Interactive3d /> : null}
      <EnginePromo />
      <Strengths />
      <Testimonials />
      <HowItWorks />
      <Engage />
      <Team />
      <Blog />
      <Faq />
    </>
  )
}
