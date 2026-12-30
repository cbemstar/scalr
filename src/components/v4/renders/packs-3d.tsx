/**
 * The interactive 3D half of the packs section: three cards for 3D alone or for 3D with renders, and
 * the launch kit for a builder's first plan. Prices and copy are in src/content/v4/interactive-3d.ts.
 * The cards copy the look of the render packs (packs.tsx), so switching between them changes the
 * offer and nothing else.
 */
import Image from "next/image"

import { launchKit as k, packs3d, pricesAreProposed, pricing3d as c, type OfferId, type Pack3d } from "@/content/v4/interactive-3d"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { BorderBeam } from "../craftwork/border-beam"
import { CheckCircle, Flag, Star } from "../icons"
import { BracketLabel } from "../section-intro"
import { PackPrice } from "./pack-price"

const POSTERS = "/v4/render-examples/interactive/posters"
const pictures: Record<Pack3d["id"], { src: string; alt: string }> = {
  single: { src: `${POSTERS}/small.webp`, alt: "3D model of a small cedar home on its street" },
  builder: { src: `${POSTERS}/family.webp`, alt: "3D model of a two-storey home in red brick and white boards" },
  developer: { src: `${POSTERS}/townhouses.webp`, alt: "3D model of a row of four gabled townhouses" },
}

export function Packs3d({ offer }: { offer: Exclude<OfferId, "renders"> }) {
  return (
    <ul className="mt-6 grid gap-4 min-[1200px]:grid-cols-3 min-[1200px]:gap-6">
      {packs3d[offer].map((pack) => {
        const dark = pack.popular
        const Icon = dark ? Star : Flag
        const picture = pictures[pack.id]
        return (
          <li key={pack.id}>
            <article
              aria-labelledby={`pack-3d-${pack.id}`}
              className={cn(
                "relative flex h-full flex-col rounded-sk-large p-2",
                dark ? "sk-on-dark bg-sk-ink text-sk-paper ring-1 ring-white/10 ring-inset" : "bg-sk-surface text-sk-ink"
              )}
            >
              {dark ? <BorderBeam size={140} duration={9} borderWidth={2} /> : null}
              <div className="relative mb-2 aspect-[3/2] w-full overflow-hidden rounded-sk-panel bg-[#f5f5f5]">
                <Image src={picture.src} alt={picture.alt} fill sizes="(min-width: 1200px) 33vw, 100vw" className="object-cover" />
              </div>
              <div className={cn("flex flex-col gap-6 rounded-sk-panel p-6 min-[810px]:p-8", dark ? "bg-sk-dark-2" : "bg-sk-surface-2")}>
                <p className={cn("sk-label flex items-center gap-3 leading-[1.35]", dark && "text-sk-note")}>
                  <Icon className="h-6 w-5 shrink-0" />
                  {pack.who}
                </p>
                <h3 id={`pack-3d-${pack.id}`} className="sk-h3">
                  {pack.name}
                </h3>
                <div className="flex flex-col gap-1">
                  <p>
                    <PackPrice price={pack.price} />
                  </p>
                  {pack.saving ? <p className={cn("sk-body", dark ? "text-sk-muted-dark" : "text-sk-muted")}>{c.save(pack.saving)}</p> : null}
                </div>
                <Button href={c.cta.href} label={c.cta.label} variant={dark ? "light" : "dark"} block />
              </div>
              <ul aria-label={`${pack.name} includes`} className="flex flex-col gap-4 px-6 pt-8 pb-8 min-[810px]:px-8">
                {pack.features.map((f) => (
                  <li key={f} className="sk-body-l flex items-start gap-3">
                    <CheckCircle className={cn("mt-0.5 size-5 shrink-0", dark && "text-sk-note")} />
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

export function LaunchKit() {
  return (
    <article id="launch-kit" aria-labelledby="launch-kit-title" className="mt-12 grid scroll-mt-28 gap-2 rounded-sk-hero bg-sk-note p-2 min-[1024px]:grid-cols-2">
      <div className="relative min-h-[260px] overflow-hidden rounded-sk-large">
        <Image
          src={`${POSTERS}/look-coastal.webp`}
          alt="3D model of a two-storey home with a pale brick base, white boards and a light grey roof"
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-6 p-6 min-[810px]:p-8 min-[1200px]:p-10">
        <BracketLabel>{k.label}</BracketLabel>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h3 id="launch-kit-title" className="sk-h3">
            {k.title}
          </h3>
          <p className="sk-h3">{k.price}</p>
        </div>
        <p className="sk-body-l">{k.lead}</p>
        <ul className="flex flex-col gap-3">
          {k.features.map((f) => (
            <li key={f} className="sk-body-l flex items-start gap-3">
              <CheckCircle className="mt-0.5 size-5 shrink-0" />
              {f}
            </li>
          ))}
        </ul>
        <Button href={k.cta.href} label={k.cta.label} />
        <p className="sk-body">
          {pricesAreProposed ? `${c.proposed} ` : null}
          {k.terms}
        </p>
      </div>
    </article>
  )
}
