"use client"

/**
 * /renders — 5. Packs: three cards in the monthly-support tier style; the builder pack is the
 * featured ink card with the Craftwork/Magic UI Border Beam. Each card's button jumps to the
 * upload form with that pack picked (?pack= is read by the form). A pack with an example board
 * shows it at the top of the card; tapping it opens the shared full-screen viewer with zoom.
 */
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Maximize2 } from "lucide-react"

import { rendersInteractive, rendersPacks as p, rendersRoute } from "@/content/v4/renders"
import { v4Routes } from "@/content/v4/site"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { StripeBadge } from "../stripe-badge"
import { BorderBeam } from "../craftwork/border-beam"
import { CheckCircle, Flag, Star } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { Viewer, type View } from "./gallery"

/**
 * `basePath` keeps the pack buttons on the page they're on; `featured` picks the highlighted pack;
 * `showInteractive` adds the interactive 3D add-on under the packs (preview deployments only).
 */
export function RendersPacks({
  basePath = rendersRoute,
  featured,
  showInteractive = false,
}: { basePath?: string; featured?: string; showInteractive?: boolean } = {}) {
  const addOn = rendersInteractive.addOn
  const withImage = p.packs.filter((pack) => pack.image)
  const [open, setOpen] = useState<{ index: number; view: View } | null>(null)
  return (
    <section id="packs" aria-labelledby="packs-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={p.label} title={p.title} lead={p.lead} titleId="packs-title" />
      <ul className="mt-12 grid gap-4 min-[1200px]:mt-16 min-[1200px]:grid-cols-3 min-[1200px]:gap-6">
        {p.packs.map((pack, i) => {
          const dark = featured ? pack.id === featured : pack.featured
          const Icon = dark ? Star : Flag
          return (
            <Reveal as="li" key={pack.id} delay={0.1 + i * 0.12}>
              <article
                aria-labelledby={`pack-${pack.id}`}
                className={cn(
                  "relative flex h-full flex-col rounded-sk-large p-2",
                  dark ? "sk-on-dark bg-sk-ink text-sk-paper ring-1 ring-white/10 ring-inset" : "bg-sk-surface text-sk-ink"
                )}
              >
                {dark ? <BorderBeam size={140} duration={9} borderWidth={2} /> : null}
                {pack.image ? (
                  <button
                    type="button"
                    onClick={() => setOpen({ index: withImage.indexOf(pack), view: "drawing" })}
                    aria-label={`View the example ${pack.name} pack full size`}
                    className="group relative isolate mb-2 block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-sk-panel bg-[#f5f5f5] [transform:translateZ(0)] focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
                  >
                    <Image
                      src={pack.image.src}
                      alt={pack.image.alt}
                      fill
                      sizes="(min-width: 1200px) 33vw, 100vw"
                      className="object-cover transition-transform duration-500 ease-[var(--sk-ease-out)] will-change-transform group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-white/95 text-sk-ink shadow-[0_6px_20px_rgb(0_0_0/0.18)] transition-[background-color,transform] duration-200 group-hover:scale-105 group-hover:bg-white">
                      <Maximize2 className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                ) : null}
                <div className={cn("flex flex-col gap-6 rounded-sk-panel p-6 min-[810px]:p-8", dark ? "bg-sk-dark-2" : "bg-sk-surface-2")}>
                  <p className={cn("sk-label flex items-center gap-3 leading-[1.35]", dark && "text-sk-note")}>
                    <Icon className="h-6 w-5 shrink-0" />
                    {pack.for}
                  </p>
                  <h3 id={`pack-${pack.id}`} className="sk-h3">
                    {pack.name}
                  </h3>
                  <p className="flex items-baseline gap-3">
                    <span className="sk-stat">{pack.price}</span>
                    {pack.priceNote ? (
                      <span className={cn("sk-body-l", dark ? "text-sk-muted-dark" : "text-sk-muted")}>{pack.priceNote}</span>
                    ) : null}
                  </p>
                  <Button
                    href={`${basePath}?pack=${pack.id}#upload`}
                    label="Start with this pack"
                    variant={dark ? "light" : "dark"}
                    block
                  />
                </div>
                <ul aria-label={`${pack.name} includes`} className="flex flex-col gap-4 px-6 pt-8 pb-8 min-[810px]:px-8">
                  {pack.includes.map((f) => (
                    <li key={f} className="sk-body-l flex items-start gap-3">
                      <CheckCircle className={cn("mt-0.5 size-5 shrink-0", dark && "text-sk-note")} />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          )
        })}
      </ul>
      {showInteractive ? (
        <Reveal className="mt-4 min-[1200px]:mt-6">
          <div className="flex flex-col gap-6 rounded-sk-large bg-sk-surface p-6 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between min-[810px]:p-8">
            <div className="flex flex-col gap-2">
              <h3 className="sk-h5">{addOn.title}</h3>
              <p className="sk-body max-w-[620px] text-sk-muted">{addOn.body}</p>
            </div>
            <div className="flex flex-col gap-4 min-[810px]:flex-row min-[810px]:items-center min-[810px]:gap-6">
              <p className="sk-small w-fit rounded-sk-pill bg-sk-note px-3 py-2">{addOn.price}</p>
              <Button href={addOn.link.href} label={addOn.link.label} variant="dark" />
            </div>
          </div>
        </Reveal>
      ) : null}
      <div className="mt-6 flex flex-col gap-3 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between">
        <p className="sk-body max-w-[820px] text-sk-muted">
          {p.footnote}{" "}
          <Link href={v4Routes.renderCost} className="underline underline-offset-4 hover:text-sk-ink">
            See what other studios charge
          </Link>
        </p>
        <StripeBadge />
      </div>
      {open && withImage.length > 0 ? (
        <Viewer
          items={withImage.map((pack) => ({ title: `${pack.name} pack`, drawing: pack.image!, drawingLabel: pack.name }))}
          index={Math.min(open.index, withImage.length - 1)}
          view={open.view}
          onIndex={(index) => setOpen((o) => (o ? { ...o, index } : o))}
          onView={(view) => setOpen((o) => (o ? { ...o, view } : o))}
          onClose={() => setOpen(null)}
          caption="Example of what the pack includes"
        />
      ) : null}
    </section>
  )
}
