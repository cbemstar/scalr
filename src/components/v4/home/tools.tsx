/**
 * 3. Tools marquee (STORCK logo strip): plain-text wordmarks of tools Scalr works with —
 * no third-party logo files, no partnership implied — scrolling left at 50px/s.
 */
import { tools } from "@/content/v4/home"

import { Marquee } from "../marquee"
import { BracketLabel } from "../section-intro"

export function Tools() {
  return (
    <section aria-labelledby="tools-title" className="border-t border-sk-line py-12 min-[1200px]:py-[72px]">
      <div className="sk-container mb-8 flex justify-center">
        <h2 id="tools-title">
          <BracketLabel as="span" className="text-sk-muted">{tools.label}</BracketLabel>
        </h2>
      </div>
      <Marquee
        items={tools.items}
        label={tools.label}
        itemClassName="text-[26px] leading-none font-bold tracking-[-0.03em] text-sk-muted min-[810px]:text-[30px]"
      />
    </section>
  )
}
