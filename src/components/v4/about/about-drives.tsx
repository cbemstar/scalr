/**
 * About 4. What drives us (STORCK `[ WHAT DRIVES US ]`: 2-column intro, then two 800px-tall
 * photos). Scalr's five working principles sit between the intro and the images as numbered
 * rows; the images are Scalr's own brand mockups (no stock team photos).
 */
import { drives } from "@/content/v4/about"

import { ParallaxImage } from "../parallax-image"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"

export function AboutDrives() {
  return (
    <section aria-labelledby="drives-title" className="sk-container sk-section">
      <SectionIntro label={drives.label} title={drives.title} lead={drives.lead} titleId="drives-title">
        <ol className="mt-4 border-t border-sk-line">
          {drives.principles.map((p, i) => (
            <Reveal as="li" key={p.title} delay={0.1 + i * 0.05}>
              <div className="grid gap-2 border-b border-sk-line py-5 min-[810px]:grid-cols-[56px_minmax(0,260px)_1fr] min-[810px]:items-baseline min-[810px]:gap-6">
                <span className="sk-label text-sk-muted" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="sk-h5">{p.title}</h3>
                <p className="sk-body text-sk-muted">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </SectionIntro>
      <ul className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:gap-8">
        {drives.images.map((img, i) => (
          <Reveal as="li" key={img.src} delay={0.1 + i * 0.1}>
            <ParallaxImage
              src={img.src}
              alt={img.alt}
              sizes="(min-width: 1200px) 688px, (min-width: 810px) 50vw, 100vw"
              frameClassName="h-[360px] rounded-sk-large bg-sk-surface-2 min-[810px]:h-[520px] min-[1200px]:h-[800px]"
            />
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
