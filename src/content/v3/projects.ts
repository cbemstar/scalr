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
  alt: string
): Project => ({
  slug,
  name,
  category,
  href: `${v3Routes.projects}/${slug}`,
  // Neutral sample-site screen on Craftwork's free MacBook Air mockup (still a placeholder).
  image: { src: `/v3/brand/project-${slug}.jpg`, alt, width: 1600, height: 1000 },
  placeholder: true,
})

export const projects: Project[] = [
  // TODO: replace with real Scalr project
  project("driplo", "Driplo", "Brand Refresh", "Laptop showing a sample coffee roaster website"),
  // TODO: replace with real Scalr project
  project("nestrow", "Nestrow", "Brand Strategy", "Laptop showing a sample property management website"),
  // TODO: replace with real Scalr project
  project("solaro", "Solaro", "Packaging Design", "Laptop showing a sample solar lantern shop website"),
  // TODO: replace with real Scalr project
  project("velina", "Velina", "Logo Design", "Laptop showing a sample architecture studio website"),
  // TODO: replace with real Scalr project (shown on /v3/projects only)
  project("arcwell", "Arcwell", "Full Branding", "Laptop showing a sample physiotherapy clinic website"),
  // TODO: replace with real Scalr project (shown on /v3/projects only)
  project("fynn-folk", "Fynn & Folk", "Visual Identity", "Laptop showing a sample homeware store website"),
]

/** The four projects featured on the home page grid. */
export const featuredProjects = projects.slice(0, 4)

/* ─── /v3/projects + project detail pages ─────────────────────────────────── */

/** /v3/projects grid order (as the reference: alphabetical). */
export const projectsPageOrder = ["arcwell", "driplo", "fynn-folk", "nestrow", "solaro", "velina"] as const

export const projectsPage = {
  title: "Projects",
  lead: "A look at the websites, automations and campaigns we build — each one made with intention, craft and care.",
  /** Shown to screen readers only while every project is a template sample. */
  placeholderNote: "These projects are samples from the site template, shown until real case studies are published.",
} as const

export type ProjectDetail = {
  description: string
  scope: string[]
  /** ISO date (yyyy-mm-dd). */
  date: string
  client: string
  about: string
  gallery: [ImageAsset, ImageAsset, ImageAsset]
}

const gallery: ProjectDetail["gallery"] = [
  { src: "/v3/brand/gallery-phone-site.jpg", alt: "Phone showing a sample small business website on mobile", width: 1600, height: 1140 },
  { src: "/v3/brand/gallery-site-detail.jpg", alt: "Close-up of a sample website hero on a laptop", width: 1600, height: 1140 },
  { src: "/v3/brand/gallery-laptop-site.jpg", alt: "Laptop showing a sample small business website homepage", width: 2000, height: 1200 },
]

/**
 * Template case-study copy (Luxina sample brands). Placeholders only — never present these as
 * Scalr clients. TODO: replace with real Scalr case studies (client sign-off, measured results).
 */
export const projectDetails: Record<string, ProjectDetail> = {
  driplo: {
    description:
      "Driplo Coffee Labs came to us mid-pivot, shifting from a small local café to a bold, experimental coffee brand. They needed a refreshed identity to reflect their new direction and capture the attention of a younger, design-savvy audience",
    scope: ["Brand Refresh", "Creative Direction"],
    date: "2025-01-05",
    client: "Driplo Coffee Labs",
    about:
      "We created a dynamic visual system using high-contrast colours, distorted type, and abstract coffee-related iconography. The result was a brand that felt artistic and adventurous—fuelling Driplo’s relaunch and social engagement",
    gallery,
  },
  nestrow: {
    description:
      "Nestrow, a small property-management firm, wanted to explain a complicated service in a simple way. They needed a clear brand strategy before spending anything on design",
    scope: ["Brand Strategy", "Messaging"],
    date: "2025-02-14",
    client: "Nestrow Property",
    about:
      "We ran positioning workshops, mapped the customer journey and wrote a messaging framework the whole team could use—giving every later design decision a clear brief",
    gallery,
  },
  solaro: {
    description:
      "Solaro makes small-batch solar lanterns and wanted packaging that felt as considered as the product inside. The boxes had to work on a shelf and in a courier bag",
    scope: ["Packaging Design", "Art Direction"],
    date: "2025-03-02",
    client: "Solaro Goods",
    about:
      "We designed a modular packaging system with warm colour coding for each product line, recyclable inserts and a simple unboxing sequence",
    gallery,
  },
  velina: {
    description:
      "Velina, an architecture studio, had outgrown a logo made in a hurry on launch day. They wanted a mark that would sit comfortably on drawings, signage and the web",
    scope: ["Logo Design"],
    date: "2025-04-18",
    client: "Velina Studio",
    about:
      "We developed a geometric wordmark drawn from the studio’s floor-plan sketches, with a compact monogram for small sizes and a short usage guide",
    gallery,
  },
  arcwell: {
    description:
      "Arcwell, a physiotherapy clinic opening its second site, needed a full brand that felt calm, credible and easy to recognise across clinics, forms and online booking",
    scope: ["Full Branding", "Website"],
    date: "2025-05-09",
    client: "Arcwell Physio",
    about:
      "We built a complete identity—logo, colour, type and photography direction—then carried it through signage, patient forms and a booking-first website",
    gallery,
  },
  "fynn-folk": {
    description:
      "Fynn & Folk, a family-run homeware store, wanted a visual identity that felt handmade without looking amateur, and that would carry from the shop floor to Instagram",
    scope: ["Visual Identity", "Social"],
    date: "2025-06-20",
    client: "Fynn & Folk",
    about:
      "We combined a hand-drawn logotype with a restrained colour palette and a simple photography style the owners can keep up themselves",
    gallery,
  },
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

/** Projects in /v3/projects order. */
export const projectsInPageOrder: Project[] = projectsPageOrder
  .map((slug) => getProject(slug))
  .filter((p): p is Project => Boolean(p))

/** The project after `slug` in page order (wraps around). Driplo → Fynn & Folk, as the reference. */
export function getNextProject(slug: string): Project {
  const list = projectsInPageOrder
  const i = list.findIndex((p) => p.slug === slug)
  return list[(i + 1) % list.length]
}
