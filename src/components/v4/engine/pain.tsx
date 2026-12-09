/**
 * /v4/monthly-support — 2. Pain: the standard section intro, then three sticky notes (note, cream, mint)
 * pinned at slight angles on desktop, the way STORCK's About stats are.
 */
import { enginePain as p } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { StickyNote, type NoteIcon, type NoteTone } from "../sticky-note"

const notes: { icon: NoteIcon; tone: NoteTone; tilt: string }[] = [
  { icon: "flag", tone: "note", tilt: "min-[1200px]:-rotate-2" },
  { icon: "target", tone: "cream", tilt: "min-[1200px]:rotate-1 min-[1200px]:translate-y-6" },
  { icon: "key", tone: "mint", tilt: "min-[1200px]:-rotate-1" },
]

export function EnginePain() {
  return (
    <section aria-labelledby="pain-title" className="sk-container sk-section">
      <SectionIntro label={p.label} title={p.title} titleId="pain-title" />
      <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-3 min-[1200px]:mt-16 min-[1200px]:gap-8">
        {p.items.map((item, i) => (
          <Reveal as="li" key={item.title} delay={0.1 + i * 0.12}>
            <StickyNote
              as="article"
              icon={notes[i].icon}
              tone={notes[i].tone}
              curl={i === 1}
              className={cn("shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)]", notes[i].tilt)}
              heading={<span className="sk-label">{String(i + 1).padStart(2, "0")}</span>}
            >
              <div className="flex flex-1 flex-col gap-3 px-6 pt-6 pb-10">
                <h3 className="sk-h4">{item.title}</h3>
                <p className="sk-body-l">{item.body}</p>
              </div>
            </StickyNote>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
