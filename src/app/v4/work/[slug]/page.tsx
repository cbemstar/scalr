/**
 * /v4/work/[slug] — STORCK project detail (work-brightly): intro + meta rows, one large image,
 * challenge / what we shipped, next projects. Statically generated for the five live projects.
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { NextProjects } from "@/components/v4/project/next-projects"
import { ProjectIntro } from "@/components/v4/project/project-intro"
import { ProjectMedia } from "@/components/v4/project/project-media"
import { ProjectStory } from "@/components/v4/project/project-story"
import { getProject, projects } from "@/content/v4/projects"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  return {
    title: `${project.name} — ${project.sector} website by Scalr`,
    description: project.description,
    alternates: { canonical: project.href },
    openGraph: {
      title: project.name,
      description: project.description,
      url: project.href,
      images: [{ url: project.image.src, alt: project.image.alt }],
    },
  }
}

export default async function V4ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  return (
    <article>
      <ProjectIntro project={project} />
      <ProjectMedia project={project} />
      <ProjectStory project={project} />
      <NextProjects slug={project.slug} />
    </article>
  )
}
