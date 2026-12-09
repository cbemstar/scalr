/**
 * Work 1. Header (STORCK Work “Section Title”): `[ PORTFOLIO ]`, the h1 in the 845px column with
 * the filter pills under it, and a social-proof row bottom-left — here a stack of the real
 * project thumbnails and a plain count (STORCK's “4K+ trust us” has no Scalr equivalent).
 */
import Image from "next/image"

import { projects } from "@/content/v4/projects"
import { workPage } from "@/content/v4/work"

import { PageHeader } from "../page-header"
import { Reveal } from "../reveal"

function Proof() {
  return (
    <Reveal fade delay={0.4} className="flex items-center gap-3.5">
      <ul aria-hidden="true" className="flex">
        {projects.slice(0, 4).map((p, i) => (
          <li key={p.slug} className={i > 0 ? "-ml-2.5" : undefined}>
            <Image
              src={p.image.src}
              alt=""
              width={48}
              height={48}
              sizes="48px"
              className="size-12 rounded-sk-pill border-2 border-sk-bg object-cover"
            />
          </li>
        ))}
      </ul>
      <p className="flex flex-col">
        <span className="sk-h6">{workPage.proof.value}</span>
        <span className="sk-small text-sk-muted">{workPage.proof.note}</span>
      </p>
    </Reveal>
  )
}

export function WorkIntro({ filters }: { filters: React.ReactNode }) {
  return (
    <PageHeader label={workPage.intro.label} title={workPage.intro.title} aside={<Proof />}>
      <Reveal delay={0.3}>{filters}</Reveal>
    </PageHeader>
  )
}
