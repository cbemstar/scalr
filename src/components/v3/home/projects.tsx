/** Projects: split header (eyebrow + H2 | “All projects”) and a 2×2 grid (1 column below 1200px). */
import { projectsSection } from "@/content/v3/home"
import { featuredProjects } from "@/content/v3/projects"

import { ProjectCard } from "../project-card"
import { SectionHeading } from "../section-heading"

export function Projects() {
  return (
    <section
      aria-labelledby="lx-projects-title"
      className="lx-container py-[100px] min-[1200px]:py-[200px]"
    >
      <div className="flex flex-col gap-10 min-[1200px]:gap-[60px]">
        <SectionHeading id="lx-projects-title" header={projectsSection} align="split" />
        <ul className="grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
          {featuredProjects.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
