/** Small building blocks of the admin that need no script. Styles: src/app/admin/admin.css. */
import type { LucideIcon } from "lucide-react"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"

import type { BadgeTone } from "@/lib/v4/admin-jobs"
import { cn } from "@/lib/utils"

export function Badge({ tone = "plain", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return <span className={cn("ad-badge", `ad-badge--${tone}`)}>{children}</span>
}

export function PageHead({
  title,
  back,
  sub,
  children,
}: {
  title: string
  /** The list this record belongs to. */
  back?: { href: string; label: string }
  sub?: React.ReactNode
  /** Buttons on the right. */
  children?: React.ReactNode
}) {
  return (
    <header className="ad-head">
      <div>
        {back ? (
          <nav aria-label="Back" className="ad-crumbs ad-mono ad-muted">
            <Link href={back.href}>
              <ChevronLeft aria-hidden="true" className="size-4" />
              {back.label}
            </Link>
          </nav>
        ) : null}
        <h1 className="ad-h1">{title}</h1>
        {sub ? <div className="ad-sub">{sub}</div> : null}
      </div>
      {children ? <div className="ad-actions">{children}</div> : null}
    </header>
  )
}

export function Panel({ title, intro, children, className }: { title?: string; intro?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("ad-panel", className)}>
      {title ? <h2 className="ad-h2">{title}</h2> : null}
      {intro ? <p className="ad-muted">{intro}</p> : null}
      {children}
    </section>
  )
}

export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="ad-facts mt-4">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <div className="ad-empty">
      <Icon aria-hidden="true" />
      <h2 className="ad-h3">{title}</h2>
      {children ? <p>{children}</p> : null}
    </div>
  )
}

/** A label with its input. `hint` is tied to the input through aria-describedby (`${id}-hint`). */
export function Field({ id, label, hint, children }: { id: string; label: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="ad-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="ad-hint">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function Check({ name, value = "1", defaultChecked, children }: { name: string; value?: string; defaultChecked?: boolean; children: React.ReactNode }) {
  return (
    <label className="ad-check">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} />
      <span>{children}</span>
    </label>
  )
}

/** Shown when some records in storage couldn't be read, so a short list never passes for the full one. */
export function ReadProblem({ failed, what }: { failed: number; what: string }) {
  if (!failed) return null
  return (
    <p role="alert" className="ad-note-text">
      {failed} {what}
      {failed === 1 ? "" : "s"} couldn&apos;t be read just now, so this list is incomplete. Reload the page to try again.
    </p>
  )
}

export function StorageOff() {
  return (
    <p role="alert" className="ad-note-text">
      Storage isn&apos;t set up on this deployment (BLOB_READ_WRITE_TOKEN), so nothing can be read or saved here.
    </p>
  )
}
