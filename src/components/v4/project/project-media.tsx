/**
 * Project 2. Media (STORCK work-brightly image grid, 740px tall at 1440). We have one real image
 * per project, so instead of a gallery (which would need invented or repeated images) it is a
 * single large panel: site imagery sits in a CSS browser-window mockup showing the live domain;
 * product photography is shown as a plain photo. An honest caption says what the image is.
 */
import Image from "next/image"

import { displayDomain, type Project } from "@/content/v4/projects"

import { ParallaxImage } from "../parallax-image"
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

export function ProjectMedia({ project }: { project: Project }) {
  return (
    <section aria-label={`${project.name} imagery`} className="sk-container">
      <Reveal>
        <figure className="flex flex-col gap-4">
          {project.frame === "browser" ? (
            <div className="relative overflow-hidden rounded-sk-large bg-sk-stone/50 px-3 py-6 min-[810px]:px-12 min-[810px]:py-16 min-[1200px]:px-[140px] min-[1200px]:py-[90px]">
              <div aria-hidden="true" className="sk-noise pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative mx-auto max-w-[1080px]">
                <BrowserFrame project={project} />
              </div>
            </div>
          ) : (
            <ParallaxImage
              src={project.image.src}
              alt={project.image.alt}
              sizes="(min-width: 1440px) 1408px, 100vw"
              frameClassName="h-[480px] rounded-sk-large bg-sk-surface-2 min-[810px]:h-[640px] min-[1200px]:h-[740px]"
              from={{ scale: 1.15, y: "-6%", opacity: 1 }}
            />
          )}
          <figcaption className="sk-small text-sk-muted">{project.caption}</figcaption>
        </figure>
      </Reveal>
    </section>
  )
}
