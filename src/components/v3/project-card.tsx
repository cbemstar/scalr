/**
 * Project card: image (oversized 3.5%, settles + blurs 2px on hover) and a name/category row.
 * Phone/tablet: 16px radius, a translucent arrow badge on the image (as the reference).
 */
import Image from "next/image"
import Link from "next/link"

import type { Project } from "@/content/v3/projects"
import { cn } from "@/lib/utils"

import { ArrowUpRightIcon } from "./icons"

export function ProjectCard({
  project,
  sizes,
  className,
  headingLevel = "h3",
  preload,
}: {
  project: Project
  sizes?: string
  className?: string
  headingLevel?: "h2" | "h3"
  /** Above-the-fold card: preload the image (LCP). */
  preload?: boolean
}) {
  const Heading = headingLevel
  return (
    <Link
      href={project.href}
      data-placeholder={project.placeholder || undefined}
      className={cn("lx-hover-card group flex flex-col overflow-hidden rounded-lx-card bg-lx-surface", className)}
    >
      <div className="relative aspect-[674/430] overflow-hidden rounded-lx-card">
        <Image
          src={project.image.src}
          alt={project.image.alt}
          fill
          {...(preload ? { preload: true } : {})}
          sizes={sizes ?? "(min-width: 1200px) 674px, calc(100vw - 40px)"}
          className="lx-hover-image object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-lx-overlay text-white min-[1200px]:hidden"
        >
          <ArrowUpRightIcon size={24} />
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 p-4 min-[1200px]:p-6">
        <Heading className="lx-title-l text-lx-text">{project.name}</Heading>
        <p className="lx-body text-lx-muted">{project.category}</p>
      </div>
    </Link>
  )
}
