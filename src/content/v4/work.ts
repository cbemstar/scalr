/**
 * /v4/work and /v4/work/[slug] page copy (STORCK Work + project detail). Project facts live in
 * projects.ts and come from the live site; nothing here adds clients, years or results.
 */
import { projects } from "./projects"
import { v4Routes, type NavLink } from "./site"

export const workPage = {
  meta: {
    title: "Website and Google Ads projects | Scalr",
    description:
      "Six live sites I’ve built, co-built or redesigned, including a Christchurch exterior cleaning company, a home builder, a new housing development and a jewellery store.",
  },
  intro: {
    /** STORCK `[ 2016-2026© ]`. */
    label: "Portfolio",
    title: "Real sites, live today. Each one built around the next step a visitor should take.",
  },
  /** Replaces STORCK's “4K+ trust us”: a plain fact about what's listed. */
  proof: { value: `${projects.length} live sites`, note: "Client sites and my own platform" },
  filterLabel: "Filter projects by industry",
  allLabel: "All",
  giant: "Projects",
  gridTitle: "All projects",
  empty: "No projects in this category yet.",
} as const

export const projectPage = {
  introLabel: "Introduction",
  meta: {
    client: "Client",
    industry: "Industry",
    builtWith: "Platform & focus",
    services: "Related service",
    liveSite: "Live site",
  },
  challengeLabel: "The challenge",
  shippedLabel: "What I built",
  resultsLabel: "Results",
  visit: "Visit live site",
  next: "Next projects.",
  nextTitle: "Next projects",
  back: { label: "All work", href: v4Routes.work } satisfies NavLink,
} as const
