/**
 * Project 2. Media (STORCK work-brightly image grid, 740px tall at 1440). We have one real image
 * per project, so instead of a gallery (which would need invented or repeated images) it is a
 * single large panel: site imagery sits in a CSS browser-window mockup showing the live domain
 * (plus a phone screenshot when we have one); product photography is shown whole at its own
 * ratio. Nothing is cropped. An honest caption says what the image is.
 */
import Image from "next/image"

import { displayDomain, type Project } from "@/content/v4/projects"

import { Reveal } from "../reveal"

function BrowserFrame({ project }: { project: Project }) {
  const { image } = project
  return (
    <div className="overflow-hidden rounded-sk-panel bg-sk-surface shadow-[0_30px_80px_-40px_rgb(17_18_18/0.45)] ring-1 ring-sk-line">
      <div aria-hidden="true" className="flex h-10 items-center gap-3 border-b border-sk-line bg-sk-surface-2 px-4 min-[810px]:h-12">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-sk-line" />
          <span className="size-2.5 rounded-full bg-sk-line" />
          <span className="size-2.5 rounded-full bg-sk-line" />
        </span>
        <span className="sk-label mx-auto max-w-[60%] truncate rounded-sk-pill bg-sk-surface px-4 py-1.5 text-[12px] text-sk-muted">
          {displayDomain(project.liveUrl)}
        </span>
        <span className="w-[42px]" />
      </div>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(min-width: 1200px) 1080px, 92vw"
        className="block h-auto w-full"
      />
    </div>
  )
}

function PhoneShot({ project }: { project: Project }) {
  const m = project.mobileImage
  if (!m) return null
  return (
    <div className="absolute -right-1 -bottom-4 w-[26%] max-w-[240px] min-[810px]:-right-6 min-[810px]:-bottom-8 min-[1200px]:-right-16">
      <div className="overflow-hidden rounded-[18px] bg-sk-surface p-1 shadow-[0_24px_60px_-24px_rgb(17_18_18/0.55)] ring-1 ring-sk-line min-[810px]:rounded-[28px] min-[810px]:p-1.5">
        <Image
          src={m.src}
          alt={m.alt}
          width={m.width}
          height={m.height}
          sizes="(min-width: 1200px) 240px, 26vw"
          className="block h-auto w-full rounded-[14px] min-[810px]:rounded-[22px]"
        />
      </div>
    </div>
  )
}

export function ProjectMedia({ project }: { project: Project }) {
  const { image } = project
  return (
    <section aria-label={`${project.name} imagery`} className="sk-container">
      <Reveal>
        <figure className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-sk-large bg-sk-stone/50 px-3 py-6 min-[810px]:px-12 min-[810px]:py-16 min-[1200px]:px-[140px] min-[1200px]:py-[90px]">
            <div aria-hidden="true" className="sk-noise pointer-events-none absolute inset-0 opacity-30" />
            {project.frame === "browser" ? (
              <div className={project.mobileImage ? "relative mx-auto max-w-[1080px] pb-4 min-[810px]:pb-8" : "relative mx-auto max-w-[1080px]"}>
                <BrowserFrame project={project} />
                <PhoneShot project={project} />
              </div>
            ) : (
              /* Photographs are shown whole at their own ratio, never cropped to a strip. */
              <div className="relative mx-auto w-full max-w-[480px]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 810px) 520px, 92vw"
                  className="block h-auto w-full rounded-sk-panel shadow-[0_30px_80px_-40px_rgb(17_18_18/0.45)]"
                />
              </div>
            )}
          </div>
          <figcaption className="sk-small text-sk-muted">{project.caption}</figcaption>
        </figure>
      </Reveal>
    </section>
  )
}
