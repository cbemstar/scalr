/**
 * Layout for the policy pages: the standard inner-page header, then plain text in the wide column
 * under the title. Uses the article text styles.
 */
import { siteConfig } from "@/config/site"

import { PageHeader } from "./page-header"

import "@/app/v4/blog/[slug]/prose.css"

const updated = new Date(`${siteConfig.legalLastUpdated}T00:00:00Z`).toLocaleDateString("en-NZ", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

export function LegalPage({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader label="Legal" title={title} lead={lead} className="pb-10 min-[810px]:pb-12 min-[1200px]:pb-14" />
      <div className="sk-container pb-20 min-[810px]:pb-28">
        <div className="grid min-[1200px]:grid-cols-[minmax(0,499fr)_minmax(0,845fr)] min-[1200px]:gap-x-16">
          <p className="sk-small mb-8 text-sk-muted min-[1200px]:mb-0">
            Last updated <time dateTime={siteConfig.legalLastUpdated}>{updated}</time>
          </p>
          <article className="sk-prose min-w-0 max-w-[720px]">{children}</article>
        </div>
      </div>
    </>
  )
}
