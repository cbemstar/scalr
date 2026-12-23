/**
 * The privacy, cookie, terms, security and business information pages. They sit outside
 * src/app/v4, so this wraps them in the site's own layout: same header, menu, contact block and
 * footer as every other page. Text styles are `.sk-legal` in src/app/v4/v4.css.
 */
import type { ReactNode } from "react"
import Link from "next/link"

import SiteLayout from "@/app/v4/layout"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const pages = [
  { label: "Privacy", href: siteConfig.legal.privacy },
  { label: "Cookies", href: siteConfig.legal.cookies },
  { label: "Terms", href: siteConfig.legal.terms },
  { label: "Render terms", href: "/renders/terms" },
  { label: "Security", href: siteConfig.legal.security },
  { label: "Business information", href: siteConfig.legal.business },
]

type LegalPageShellProps = {
  title: string
  /** Short intro under the title */
  lead?: string
  children: ReactNode
  className?: string
}

export function LegalPageShell({ title, lead, children, className }: LegalPageShellProps) {
  return (
    <SiteLayout>
      <div className="sk-container pt-[124px] pb-24 min-[810px]:pt-[150px]">
        <header className="flex max-w-[820px] flex-col gap-6">
          <h1 className="sk-h1">{title}</h1>
          {lead ? <p className="sk-lead text-sk-muted">{lead}</p> : null}
        </header>

        <article className={cn("sk-legal mt-12 max-w-[820px] rounded-sk-panel bg-sk-surface p-6 min-[810px]:p-10", className)}>
          {children}
        </article>

        <nav aria-label="Policies and business details" className="mt-8 max-w-[820px]">
          <ul className="flex flex-wrap gap-x-6">
            {pages.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="sk-body inline-flex min-h-11 items-center text-sk-muted decoration-1 underline-offset-4 transition-colors hover:text-sk-ink hover:underline"
                >
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </SiteLayout>
  )
}
