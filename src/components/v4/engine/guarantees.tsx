/**
 * /v4/engine — 9. Guarantees: an ink panel with four seal-style cards. Each seal is a scalloped
 * badge (sticky-note yellow) that turns slowly (CSS transform; still under reduced motion) with
 * an icon at its centre; the promise sits beside it in large type.
 */
import { engineGuarantees as g } from "@/content/v4/engine"

import { Flag, Heart, Key, Target } from "../icons"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"

const icons = [Target, Flag, Key, Heart]

/** Scalloped badge outline in a 100×100 box: r(θ) = 46 + 3·cos(20θ). */
const SEAL_PATH = (() => {
  const pts: string[] = []
  const steps = 240
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const r = 46 + 3 * Math.cos(20 * a)
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join("L")}Z`
})()

function Seal({ index }: { index: number }) {
  const Icon = icons[index % icons.length]
  return (
    <div aria-hidden="true" className="relative size-[96px] shrink-0 min-[810px]:size-[112px] min-[1200px]:size-[132px]">
      <svg viewBox="0 0 100 100" className="sk-spin-slow absolute inset-0 size-full text-sk-note">
        <path d={SEAL_PATH} fill="currentColor" />
        <circle cx="50" cy="50" r="37" fill="none" stroke="var(--sk-ink)" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="2 2.4" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-sk-ink">
        <Icon className="size-7 min-[1200px]:size-8" />
        <span className="sk-label text-[12px]">{String(index + 1).padStart(2, "0")}</span>
      </div>
    </div>
  )
}

export function EngineGuarantees() {
  return (
    <section aria-labelledby="guarantees-title" className="sk-container sk-section">
      <div className="sk-on-dark relative isolate overflow-hidden rounded-sk-hero bg-sk-ink px-4 py-14 text-sk-paper min-[810px]:px-10 min-[810px]:py-20 min-[1200px]:px-16 min-[1200px]:py-[100px]">
        <div aria-hidden="true" className="sk-noise absolute inset-0 -z-10 opacity-25" />
        <div className="grid gap-8 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16">
          <Reveal y={-40} delay={0}>
            <BracketLabel className="text-sk-note">{g.label}</BracketLabel>
          </Reveal>
          <div className="flex flex-col gap-6">
            <Reveal>
              <h2 id="guarantees-title" className="sk-h2 sk-indent text-white">
                {g.title}
              </h2>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="sk-lead max-w-[720px] text-sk-paper/85">{g.lead}</p>
            </Reveal>
          </div>
        </div>

        <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:gap-6">
          {g.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={0.1 + i * 0.1}>
              <article className="flex h-full flex-col gap-6 rounded-sk-large bg-sk-dark-2 p-6 ring-1 ring-white/10 ring-inset min-[480px]:flex-row min-[480px]:items-start min-[810px]:p-8">
                <Seal index={i} />
                <div className="flex flex-col gap-3">
                  <h3 className="sk-h4 text-white">{item.title}</h3>
                  <p className="sk-body-l text-sk-paper/85">{item.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
