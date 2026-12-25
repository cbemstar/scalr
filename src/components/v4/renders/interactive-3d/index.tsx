"use client"

/** /renders — Interactive 3D: the home viewer, with a way through to its own page. */
import { rendersInteractive as c } from "@/content/v4/interactive-3d"

import { Button } from "../../button"
import { SectionIntro } from "../../section-intro"
import { HomeStudio } from "./studio"

export function RendersInteractive() {
  return (
    <section id="interactive" aria-labelledby="interactive-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="interactive-title" />
      <div className="mt-12 min-[1200px]:mt-16">
        <HomeStudio />
      </div>
      <div className="mt-6 flex min-[810px]:justify-end">
        <Button href={c.more.href} label={c.more.label} />
      </div>
    </section>
  )
}
