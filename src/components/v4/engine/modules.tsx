/**
 * /v4/monthly-support — 4. Modules (#inside): what runs every month, as a bento of white cards (p 8,
 * r24) with a mockup panel (r16) on top. 6-column grid on desktop (3 + 3, 2 + 2 + 2, then the
 * report card full width), 2 columns on tablet, 1 on phone. Each card carries a plan tag:
 * “Both plans”, or “Admin + marketing” for modules only in that plan.
 */
import Image from "next/image"

import { engineModules, tierNames, type EngineModule } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { CheckCircle } from "../icons"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

const layout: Record<string, string> = {
  assistants: "min-[1200px]:col-span-3",
  content: "min-[1200px]:col-span-3",
  website: "min-[1200px]:col-span-2",
  ads: "min-[1200px]:col-span-2",
  email: "min-[810px]:col-span-2 min-[1200px]:col-span-2",
  report: "min-[810px]:col-span-2 min-[1200px]:col-span-6",
}

function TierTag({ tier, className }: { tier: EngineModule["tier"]; className?: string }) {
  const core = tier === "core"
  return (
    <span
      className={cn(
        "sk-label inline-flex shrink-0 items-center gap-2 rounded-sk-pill px-3 py-2 whitespace-nowrap",
        core ? "bg-sk-ink text-white" : "bg-sk-note text-sk-ink",
        className
      )}
    >
      <span className="sr-only">Included in: </span>
      {core ? "Both plans" : tierNames.full}
    </span>
  )
}

function ModuleCard({ m, index }: { m: EngineModule; index: number }) {
  const wide = m.id === "report"
  const portrait = m.image ? m.image.height > m.image.width : false
  return (
    <article
      aria-labelledby={`module-${m.id}`}
      className={cn(
        "sk-hover-card sk-hover-card--soft flex h-full flex-col gap-2 rounded-sk-large bg-sk-surface p-2",
        wide && "min-[810px]:grid min-[810px]:grid-cols-2 min-[810px]:items-stretch"
      )}
    >
      {m.image ? (
        <div
          className={cn(
            "relative overflow-hidden rounded-sk-panel bg-sk-surface-2 min-[810px]:h-[300px] min-[1200px]:h-[340px]",
            // Phones show the whole drawing under the tag; wider cards have room to crop it.
            portrait ? "h-[260px]" : "max-[809px]:aspect-[3/2] max-[809px]:bg-[#ececec]",
            wide && "min-[810px]:order-2 min-[810px]:h-full min-[810px]:min-h-[340px]"
          )}
        >
          <Image
            src={m.image.src}
            alt={m.image.alt}
            fill
            sizes={wide ? "(min-width: 810px) 50vw, 100vw" : "(min-width: 1200px) 33vw, (min-width: 810px) 50vw, 100vw"}
            className={cn("sk-hover-image object-cover", portrait ? "object-[center_35%]" : "object-center max-[809px]:object-contain max-[809px]:object-bottom")}
          />
          <TierTag tier={m.tier} className="absolute top-3 left-3" />
        </div>
      ) : (
        <TierTag tier={m.tier} className="m-4" />
      )}
      <div className={cn("flex flex-1 flex-col gap-4 px-4 pt-4 pb-6 min-[810px]:px-6", wide && "min-[810px]:justify-center min-[810px]:py-10")}>
        <p className="sk-label text-sk-muted">
          {String(index + 1).padStart(2, "0")} / {String(engineModules.length).padStart(2, "0")}
        </p>
        <h3 id={`module-${m.id}`} className="sk-h4">
          {m.name}
        </h3>
        <p className="sk-body-l">{m.monthly}</p>
        <ul aria-label={`${m.name} includes`} className="mt-auto flex flex-col gap-2.5 border-t border-sk-line pt-4">
          {m.details.map((d) => (
            <li key={d} className="sk-body flex items-start gap-2.5 text-sk-muted">
              <CheckCircle className="mt-0.5 size-4 shrink-0 text-sk-ink" />
              {d}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export function EngineModules() {
  return (
    <section id="inside" aria-labelledby="inside-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label="What’s included" title="What you get every month." titleId="inside-title">
        <Reveal delay={0.35}>
          <ul aria-label="Tier tags" className="flex flex-wrap gap-x-6 gap-y-3">
            <li className="sk-body flex items-center gap-3 text-sk-muted">
              <TierTag tier="core" /> In {tierNames.core} and {tierNames.full}
            </li>
            <li className="sk-body flex items-center gap-3 text-sk-muted">
              <TierTag tier="full" /> {tierNames.full} only
            </li>
          </ul>
        </Reveal>
      </SectionIntro>

      <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-6 min-[1200px]:gap-6">
        {engineModules.map((m, i) => (
          <Reveal as="li" key={m.id} delay={0.1 + (i % 3) * 0.1} className={layout[m.id]}>
            <ModuleCard m={m} index={i} />
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
