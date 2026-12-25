"use client"

/**
 * Home: interactive 3D. The same sample home in four looks, switched by the visitor, so the idea is
 * clear before any 3D loads. The pictures are made from the model on /renders/interactive-3d.
 */
import { useState } from "react"
import Image from "next/image"

import { homeInteractive as c } from "@/content/v4/interactive-3d"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { FilterPills } from "../filter-pills"
import { SectionIntro } from "../section-intro"

export function Interactive3d() {
  const [look, setLook] = useState<string>(c.looks[0].value)
  /** The other pictures load once the visitor reaches for the choices. */
  const [all, setAll] = useState(false)
  return (
    <section aria-labelledby="home-3d-title" className="sk-container sk-section">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="home-3d-title" />
      <div className="mt-12 rounded-sk-hero bg-sk-surface p-2 min-[1200px]:mt-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-sk-large bg-sk-surface-2 min-[810px]:aspect-video">
          {c.looks.map((l) =>
            all || l.value === look ? (
              <Image
                key={l.value}
                src={`/v4/render-examples/interactive/posters/look-${l.value}.webp`}
                alt={l.value === look ? l.alt : ""}
                fill
                sizes="(min-width: 1440px) 1392px, 100vw"
                className={cn("object-cover transition-opacity duration-500 motion-reduce:transition-none", l.value !== look && "opacity-0")}
              />
            ) : null
          )}
        </div>
        <div
          className="flex flex-col gap-6 px-3 pt-5 pb-4 min-[810px]:px-5 min-[1024px]:flex-row min-[1024px]:items-center min-[1024px]:justify-between"
          onPointerEnter={() => setAll(true)}
          onFocus={() => setAll(true)}
        >
          <FilterPills label={c.pickLook} options={c.looks} value={look} onChange={setLook} />
          <div className="flex flex-wrap gap-3">
            <Button href={c.primary.href} label={c.primary.label} />
            <Button href={c.secondary.href} label={c.secondary.label} variant="light" className="ring-1 ring-sk-ink/15 ring-inset" />
          </div>
        </div>
      </div>
      <p className="sk-body mt-4 px-2 text-sk-muted">{c.note}</p>
    </section>
  )
}
