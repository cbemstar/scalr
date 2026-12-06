import type { Metadata } from "next"

import { ProjectCard } from "@/components/v3/project-card"
import { ScrollHero } from "@/components/v3/content/scroll-hero"
import { projectsInPageOrder, projectsPage } from "@/content/v3/projects"
import { v3Routes } from "@/content/v3/site"

export const metadata: Metadata = {
  title: "Projects",
  description: projectsPage.lead,
  alternates: { canonical: v3Routes.projects },
  openGraph: { title: "Projects — Scalr", description: projectsPage.lead, url: v3Routes.projects },
}

export default function ProjectsPage() {
  const allPlaceholders = projectsInPageOrder.every((p) => p.placeholder)
  return (
    <>
      <ScrollHero
        id="lx-projects-title"
        title={projectsPage.title}
        lead={projectsPage.lead}
        maxWidth={600}
        minScale={0.8}
        distance={753}
      />
      <section aria-labelledby="lx-projects-title" className="lx-container">
        {allPlaceholders ? <p className="sr-only">{projectsPage.placeholderNote}</p> : null}
        <ul className="grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2">
          {projectsInPageOrder.map((project, i) => (
            <li key={project.slug}>
              <ProjectCard project={project} headingLevel="h2" preload={i < 2} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
