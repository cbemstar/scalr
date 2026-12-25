import Link from "next/link"

export default function AdminNotFound() {
  return (
    <div className="ad-page">
      <section className="ad-panel ad-stack">
        <h1 className="ad-h1">That record isn&apos;t here</h1>
        <p className="ad-muted max-w-[60ch]">The link may be old, or the record couldn&apos;t be read just now.</p>
        <div className="ad-actions">
          <Link href="/admin/renders" className="ad-btn ad-btn--ink">
            All render jobs
          </Link>
          <Link href="/admin/clients" className="ad-btn ad-btn--line">
            All clients
          </Link>
        </div>
      </section>
    </div>
  )
}
