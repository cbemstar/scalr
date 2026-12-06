/**
 * Project detail (reference: /projects/driplo). Hero (H1, description + details table, wide image),
 * an "about" paragraph, a three-image gallery and a full-width Next Project card.
 * Every project is currently a Luxina template sample (`placeholder: true`) → noindex.
 */
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import { AsteriskIcon } from "@/components/v3/icons"
import { formatArticleDate } from "@/content/v3/articles"
import { getNextProject, getProject, projectDetails, projectsInPageOrder } from "@/content/v3/projects"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return projectsInPageOrder.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  const detail = projectDetails[slug]
  if (!project || !detail) return {}
  return {
    title: `${project.name} — ${project.category}`,
    description: detail.description.slice(0, 155),
    alternates: { canonical: project.href },
    openGraph: {
      title: project.name,
      description: detail.description.slice(0, 155),
      url: project.href,
      images: [{ url: project.image.src, alt: project.image.alt }],
    },
    // Template sample, not a real Scalr case study.
    ...(project.placeholder ? { robots: { index: false, follow: true } } : {}),
  }
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-lx-line pb-4 last:border-b-0 last:pb-0">
      <dt className="lx-body text-lx-muted">{label}</dt>
      <dd className="lx-body text-right text-lx-text">{children}</dd>
    </div>
  )
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = getProject(slug)
  const detail = projectDetails[slug]
  if (!project || !detail) notFound()
  const next = getNextProject(slug)
  const [g1, g2, g3] = detail.gallery

  return (
    <article data-placeholder={project.placeholder || undefined}>
      <header className="lx-container pt-[120px] min-[1200px]:pt-[180px]">
        <div className="lx-appear flex flex-col gap-10 min-[1200px]:gap-[60px]">
          <div className="flex flex-col gap-4 min-[1200px]:gap-10">
            <h1 className="lx-display text-lx-text">{project.name}</h1>
            <div className="flex flex-col gap-7 min-[1200px]:flex-row min-[1200px]:items-start min-[1200px]:justify-between">
              <p className="lx-lead max-w-[600px] text-lx-muted">{detail.description}</p>
              <dl className="flex w-full flex-col gap-4 min-[1200px]:max-w-[400px]">
                <DetailRow label="Scope">
                  <span className="inline-flex flex-wrap items-center justify-end gap-3">
                    {detail.scope.map((s, i) => (
                      <span key={s} className="inline-flex items-center gap-3">
                        {i > 0 ? <AsteriskIcon size={16} className="text-lx-muted" aria-hidden="true" /> : null}
                        {s}
                      </span>
                    ))}
                  </span>
                </DetailRow>
                <DetailRow label="Date">
                  <time dateTime={detail.date}>{formatArticleDate(detail.date)}</time>
                </DetailRow>
                <DetailRow label="Client">{detail.client}</DetailRow>
              </dl>
            </div>
          </div>
          <div className="relative h-[270px] overflow-hidden rounded-lx-card min-[810px]:h-auto min-[810px]:aspect-[1360/810] min-[1200px]:rounded-lx-banner">
            <Image
              src={project.image.src}
              alt={project.image.alt}
              fill
              preload
              sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)"
              className="object-cover"
            />
          </div>
        </div>
      </header>

      <section aria-label="Project overview" className="lx-container pt-[120px] min-[1200px]:pt-[180px]">
        <div className="flex flex-col gap-10 min-[1200px]:gap-[60px]">
          <div className="flex justify-end">
            <p className="lx-lead max-w-[800px] text-lx-muted">{detail.about}</p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 min-[810px]:grid-cols-2">
              {[g1, g2].map((img) => (
                <div
                  key={img.src}
                  className="relative aspect-[350/249] overflow-hidden rounded-lx-card min-[1200px]:aspect-[674/479]"
                >
                  <Image src={img.src} alt={img.alt} fill sizes="(min-width: 810px) 50vw, calc(100vw - 40px)" className="object-cover" />
                </div>
              ))}
            </div>
            <div className="relative aspect-[350/249] overflow-hidden rounded-lx-card min-[810px]:aspect-[1360/810]">
              <Image src={g3.src} alt={g3.alt} fill sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Next project" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
        <Link
          href={next.href}
          className="lx-focus-light group relative flex h-[810px] items-center justify-center overflow-hidden rounded-lx-card bg-lx-ink min-[810px]:h-auto min-[810px]:aspect-[1360/810] min-[1200px]:rounded-lx-banner"
        >
          <Image
            src={next.image.src}
            alt=""
            fill
            sizes="(min-width: 1440px) 1360px, calc(100vw - 40px)"
            className="object-cover transition-[filter] duration-[600ms] ease-[var(--lx-ease-out)] group-hover:blur-[5px] group-focus-visible:blur-[5px]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-lx-overlay" />
          <span className="relative flex flex-col items-center gap-3 px-5 text-center transition-transform duration-[600ms] ease-[var(--lx-ease-out)] group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 min-[1200px]:gap-5">
            <span className="lx-lead text-lx-on-dark min-[1200px]:text-[80px] min-[1200px]:leading-none min-[1200px]:font-semibold min-[1200px]:tracking-[-0.04em] min-[1200px]:text-white">Next Project</span>
            <span className="lx-cta text-white">{next.name}</span>
          </span>
        </Link>
      </nav>
    </article>
  )
}
