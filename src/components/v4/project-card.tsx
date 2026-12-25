/**
 * Project card (STORCK work card, 688×702 at 1440): white frame (r24, padding 8) around a
 * scroll-settling image (r20); title row with name (H4), mono `[ sector ]`, one-line summary.
 * Hover: image scales 1.1 and blurs, the project name fades up in the centre, and the notch dot
 * turns into an arrow circle that spins from 180° to 0. Shared by home and /v4/work (phase 2).
 * Per-project `cover` settings keep text and subjects in frame (contain + matching background
 * for social images, an object-position for photos and screenshots).
 */
import Link from "next/link"

import type { Project } from "@/content/v4/projects"
import { cn } from "@/lib/utils"

import { ArrowRight } from "./icons"
import { ParallaxImage } from "./parallax-image"

export function ProjectCard({ project, className, headingLevel = 3 }: { project: Project; className?: string; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3"
  const contain = project.cover?.fit === "contain"
  return (
    <Link
      href={project.href}
      className={cn("sk-hover-card group flex flex-col rounded-sk-large bg-sk-surface p-2", className)}
    >
      <div className="relative">
        <ParallaxImage
          src={project.cover?.src ?? project.image.src}
          alt={project.cover?.alt ?? project.image.alt}
          sizes="(min-width: 1200px) 672px, (min-width: 810px) 50vw, 100vw"
          frameClassName="aspect-[672/551] rounded-sk-image bg-sk-surface-2"
          frameStyle={project.cover?.background ? { backgroundColor: project.cover.background } : undefined}
          /* Contained covers (social images with big text) get a little breathing room. */
          layerClassName={contain ? "inset-[4%]" : undefined}
          from={contain ? { scale: 1.05, y: "-3%", opacity: 0.5 } : undefined}
          className={cn("sk-hover-image", contain && "object-contain")}
          style={project.cover?.position ? { objectPosition: project.cover.position } : undefined}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-sk-ink/0 transition-colors duration-500 group-hover:bg-sk-ink/30"
          >
            <span className="translate-y-3 text-[clamp(28px,1.4rem+1.4vw,44px)] font-bold tracking-[-0.04em] text-white opacity-0 transition-all duration-500 ease-[var(--sk-ease-out)] group-hover:translate-y-0 group-hover:opacity-100">
              {project.name}
            </span>
          </span>
        </ParallaxImage>
        {/* Notch: dot → arrow circle */}
        <span aria-hidden="true" className="absolute bottom-0 left-1/2 flex h-5 w-16 -translate-x-1/2 items-end justify-center">
          <span className="absolute inset-x-0 bottom-0 h-5 rounded-t-full bg-sk-surface" />
          <span className="relative mb-1.5 size-1.5 rounded-full bg-sk-muted transition-all duration-300 group-hover:scale-0" />
          <span className="absolute bottom-0 flex size-9 translate-y-1/2 rotate-180 items-center justify-center rounded-full bg-sk-ink text-white opacity-0 transition-all duration-[var(--sk-duration-roll)] ease-[var(--sk-ease-spring)] group-hover:rotate-0 group-hover:opacity-100 group-focus-visible:rotate-0 group-focus-visible:opacity-100">
            <ArrowRight className="size-4" />
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-2 px-4 pt-7 pb-5 min-[810px]:px-6">
        <div className="flex flex-col gap-1 min-[1200px]:flex-row min-[1200px]:flex-wrap min-[1200px]:items-baseline min-[1200px]:justify-between min-[1200px]:gap-x-4">
          <H className="sk-h4">{project.name}</H>
          <p className="sk-label leading-[1.35] text-sk-muted">
            <span aria-hidden="true">[ </span>
            {project.sector}
            <span aria-hidden="true"> ]</span>
          </p>
        </div>
        <p className="sk-body">{project.summary}</p>
      </div>
    </Link>
  )
}
