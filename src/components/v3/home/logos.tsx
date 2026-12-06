/**
 * Tool wordmarks marquee (“Tools we connect, automate and build with”).
 * Same tile as the reference's client logos (140×100, white, r12) but plain text wordmarks —
 * no third-party logo artwork.
 */
import { tools } from "@/content/v3/home"

import { Marquee } from "../marquee"

export function Logos() {
  return (
    <section
      aria-labelledby="lx-tools-title"
      className="flex justify-center pb-[100px] min-[1200px]:px-10 min-[1200px]:pb-[200px]"
    >
      <div className="flex w-full max-w-[1000px] flex-col items-center gap-6">
        <h2 id="lx-tools-title" className="lx-body px-5 text-center text-lx-muted">
          {tools.heading}
        </h2>
        <Marquee label={tools.heading} gap={16}>
          {tools.items.map((name) => (
            <li
              key={name}
              className="flex h-[100px] w-[140px] shrink-0 items-center justify-center rounded-lx-tile bg-lx-surface px-3 text-center text-[17px] leading-[1.1] font-semibold tracking-[-0.03em] text-lx-muted"
            >
              {name}
            </li>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
