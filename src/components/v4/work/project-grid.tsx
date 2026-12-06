"use client"

/**
 * Work 2. Grid (STORCK Work “Section Work”): giant decorative “Projects” title over a 2-column
 * grid (688px cards, gap 32) of the shared project cards. When the filter changes, cards
 * leave/enter with opacity + scale and the rest glide into place (motion layout = transforms
 * only). Reduced motion: MotionConfig drops the transforms, leaving a fade.
 */
import { AnimatePresence, motion } from "motion/react"

import type { Project } from "@/content/v4/projects"
import { workPage } from "@/content/v4/work"

import { GiantTitle } from "../giant-title"
import { skSpring } from "../motion"
import { ProjectCard } from "../project-card"
import { Reveal } from "../reveal"

export function ProjectGrid({ items, status }: { items: Project[]; status: string }) {
  return (
    <section aria-labelledby="projects-title" className="sk-container pb-[var(--sk-section-y)]">
      <GiantTitle as="p" decorative estimate={4.6}>
        {workPage.giant}
      </GiantTitle>
      <h2 id="projects-title" className="sr-only">
        {workPage.gridTitle}
      </h2>
      {/* Announces the result of a filter change. */}
      <p aria-live="polite" className="sr-only">
        {status}
      </p>
      <ul className="relative grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:gap-8">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={skSpring.ui}
            >
              <Reveal delay={0.1 + (i % 2) * 0.1}>
                <ProjectCard project={p} />
              </Reveal>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length === 0 ? <p className="sk-body-l text-sk-muted">{workPage.empty}</p> : null}
    </section>
  )
}
