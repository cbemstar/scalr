/**
 * Links between /renders and its focused pages (src/content/v4/render-landings.ts), so search
 * engines and visitors can reach each one. `current` leaves out the page it's on: a landing slug,
 * or the address of a guide.
 */
import Link from "next/link"

import { renderGuides, renderLandingHref, renderLandingLinks as l, renderLandings } from "@/content/v4/render-landings"
import { rendersRoute } from "@/content/v4/renders"
import { homeConfigurator } from "@/content/v4/home-configurator"
import { rendersInteractive } from "@/content/v4/interactive-3d"
import { v4Routes } from "@/content/v4/site"
import { show3d, showConfigurator } from "@/lib/v4/flags"

import { ArrowRight } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function RendersLandingLinks({ current }: { current?: string }) {
  const links = [
    ...(current ? [{ href: rendersRoute, label: "All off-plan renders", blurb: "Packs, examples and how the service works." }] : []),
    ...(show3d && current !== v4Routes.interactive3d
      ? [{ href: v4Routes.interactive3d, label: rendersInteractive.linkLabel, blurb: rendersInteractive.linkBlurb }]
      : []),
    ...(showConfigurator && current !== v4Routes.homeConfigurator
      ? [{ href: v4Routes.homeConfigurator, label: homeConfigurator.linkLabel, blurb: homeConfigurator.linkBlurb }]
      : []),
    ...renderLandings
      .filter((p) => p.slug !== current)
      .map((p) => ({ href: renderLandingHref(p.slug), label: p.linkLabel, blurb: p.linkBlurb })),
    ...renderGuides.filter((g) => g.href !== current),
  ]
  return (
    <section aria-labelledby="landing-links-title" className="sk-container sk-section">
      <SectionIntro label={l.label} title={l.title} titleId="landing-links-title" />
      <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-3">
        {links.map((link, i) => (
          <Reveal as="li" key={link.href} delay={0.08 * i}>
            <Link
              href={link.href}
              className="group flex h-full flex-col gap-4 rounded-sk-large bg-sk-surface p-6 transition-colors hover:bg-sk-surface-2 focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none min-[810px]:p-8"
            >
              <span className="sk-h5 flex items-center justify-between gap-4">
                {link.label}
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="sk-body text-sk-muted">{link.blurb}</span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
