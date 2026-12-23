/**
 * Project 3. Story (STORCK `[ CHALLENGES ]` and `[ FINAL RESULT ]` blocks): 2-column rows —
 * label left, H3 right — using the challenge and “what we shipped” lines from the live
 * portfolio, the results when there are real figures, then a button to the live site.
 */
import type { Project } from "@/content/v4/projects"
import { projectPage } from "@/content/v4/work"

import { Button } from "../button"
import { Reveal } from "../reveal"
import { BracketLabel } from "../section-intro"
import { ResultsFigures } from "./results-figures"

function Row({ label, children, id }: { label: string; children: React.ReactNode; id: string }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 min-[810px]:gap-8 min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-16"
    >
      <Reveal y={-40} delay={0}>
        <h2 id={id}>
          <BracketLabel as="span">{label}</BracketLabel>
        </h2>
      </Reveal>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  )
}

export function ProjectStory({ project }: { project: Project }) {
  const visit = (
    <Reveal delay={0.3}>
      <Button href={project.liveUrl} label={projectPage.visit} external />
    </Reveal>
  )
  return (
    <div className="sk-container sk-section flex flex-col gap-16 min-[1200px]:gap-[100px]">
      <Row label={projectPage.challengeLabel} id="challenge-title">
        <Reveal delay={0.15}>
          <p className="sk-h3">{project.challenge}</p>
        </Reveal>
      </Row>
      <Row label={projectPage.shippedLabel} id="shipped-title">
        <Reveal delay={0.15}>
          <p className="sk-h3">{project.shipped}</p>
        </Reveal>
        {project.results ? null : visit}
      </Row>
      {project.results ? (
        <Row label={projectPage.resultsLabel} id="results-title">
          <Reveal delay={0.15}>
            <p className="sk-h3">{project.results.lead}</p>
          </Reveal>
          <ResultsFigures results={project.results} />
          {visit}
        </Row>
      ) : null}
    </div>
  )
}
