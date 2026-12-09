"use client"

/**
 * /v4/work client shell: owns the industry filter so the pills (in the header column) and the
 * grid below stay in sync. Without JS every project shows and the pills are inert.
 */
import { useState } from "react"

import { projectCategories, projects } from "@/content/v4/projects"
import { workPage } from "@/content/v4/work"

import { FilterPills } from "../filter-pills"
import { ProjectGrid } from "./project-grid"
import { WorkIntro } from "./work-intro"

const ALL = "all"

export function WorkIndex() {
  const [filter, setFilter] = useState(ALL)
  const items = filter === ALL ? projects : projects.filter((p) => p.sector === filter)
  const options = [
    { value: ALL, label: workPage.allLabel },
    ...projectCategories.map((c) => ({ value: c, label: c })),
  ]
  const status =
    filter === ALL ? "" : `Showing ${items.length} ${items.length === 1 ? "project" : "projects"} in ${filter}.`

  return (
    <>
      <WorkIntro
        filters={<FilterPills options={options} value={filter} onChange={setFilter} label={workPage.filterLabel} />}
      />
      <ProjectGrid items={items} status={status} />
    </>
  )
}
