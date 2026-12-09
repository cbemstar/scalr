/**
 * Project 4. Next projects (STORCK “Next projects.”): giant decorative title and the next two
 * projects in the list (wrapping), as shared project cards.
 */
import { nextProjects } from "@/content/v4/projects"
import { projectPage } from "@/content/v4/work"

import { Button } from "../button"
import { GiantTitle } from "../giant-title"
import { ProjectCard } from "../project-card"
import { Reveal } from "../reveal"

export function NextProjects({ slug }: { slug: string }) {
  const items = nextProjects(slug, 2)
  return (
    <section aria-labelledby="next-title" className="sk-container pb-[var(--sk-section-y)]">
      <GiantTitle as="p" decorative estimate={7.2}>
        {projectPage.next}
      </GiantTitle>
      <h2 id="next-title" className="sr-only">
        {projectPage.nextTitle}
      </h2>
      <ul className="relative grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:gap-8">
        {items.map((p, i) => (
          <Reveal as="li" key={p.slug} delay={0.1 + i * 0.1}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </ul>
      <div className="mt-10 flex justify-center">
        <Button href={projectPage.back.href} label={projectPage.back.label} />
      </div>
    </section>
  )
}
