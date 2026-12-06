/**
 * Projects — Luxina template entries kept as placeholders until real Scalr case studies exist.
 * TODO: replace with real Scalr projects (client sign-off, real imagery and outcomes).
 */
import { v3Routes } from "./site"
import type { ImageAsset } from "./home"

export type Project = {
  slug: string
  name: string
  category: string
  href: string
  image: ImageAsset
  /** Template content — must not ship as a real case study. */
  placeholder: boolean
}

const project = (
  slug: string,
  name: string,
  category: string,
  file: string,
  height: number,
  alt: string
): Project => ({
  slug,
  name,
  category,
  href: `${v3Routes.projects}/${slug}`,
  image: { src: `/v3/${file}`, alt, width: 1200, height },
  placeholder: true,
})

export const projects: Project[] = [
  // TODO: replace with real Scalr project
  project("driplo", "Driplo", "Brand Refresh", "projects-driplo.jpg", 800, "Matte black turntable on a pale shelf"),
  // TODO: replace with real Scalr project
  project("nestrow", "Nestrow", "Brand Strategy", "projects-nestrow.jpg", 908, "Red angular sculpture against a blue sky"),
  // TODO: replace with real Scalr project
  project("solaro", "Solaro", "Packaging Design", "projects-solaro.jpg", 904, "Rust-orange padded armchair on a steel frame"),
  // TODO: replace with real Scalr project
  project("velina", "Velina", "Logo Design", "projects-velina.jpg", 904, "Looking up at a coral and blue apartment tower"),
  // TODO: replace with real Scalr project (shown on /v3/projects only)
  project("arcwell", "Arcwell", "Full Branding", "projectspage-arcwell.jpg", 904, "Arcwell brand identity project"),
  // TODO: replace with real Scalr project (shown on /v3/projects only)
  project("fynn-folk", "Fynn & Folk", "Visual Identity", "projectspage-fynn-folk.jpg", 800, "Fynn & Folk visual identity project"),
]

/** The four projects featured on the home page grid. */
export const featuredProjects = projects.slice(0, 4)
