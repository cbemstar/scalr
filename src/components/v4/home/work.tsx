/**
 * 4. Work (STORCK “Projects”): giant fit-to-width title over a 2×2 grid (gap 32) of the four
 * featured live projects, then a link to all work.
 */
import { work } from "@/content/v4/home"
import { featuredProjects } from "@/content/v4/projects"

import { Button } from "../button"
import { GiantTitle } from "../giant-title"
import { ProjectCard } from "../project-card"
import { Reveal } from "../reveal"

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="sk-container sk-section">
      <GiantTitle id="work-title" estimate={4.6}>
        {work.title}
      </GiantTitle>
      <ul className="relative grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:gap-8">
        {featuredProjects.map((p, i) => (
          <Reveal as="li" key={p.slug} delay={0.1 + (i % 2) * 0.1}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </ul>
      <div className="mt-10 flex justify-center">
        <Button href={work.allWork.href} label={work.allWork.label} />
      </div>
    </section>
  )
}
