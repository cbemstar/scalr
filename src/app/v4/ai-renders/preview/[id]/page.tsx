/**
 * /ai-renders/preview/<id> — a client's private preview page: Karan's message, the watermarked
 * previews he approved, the price and the pay button. Once the job is marked paid, the same page
 * offers the full-resolution downloads. Not indexed; without the job's key cookie it's a 404.
 *
 * The key arrives as an HttpOnly cookie set by /api/renders/open (the emailed link), so it never
 * sits in this page's URL where analytics would record it. Older ?k= links are sent through
 * /api/renders/open first.
 */
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { Button } from "@/components/v4/button"
import { CheckCircle } from "@/components/v4/icons"
import { BracketLabel } from "@/components/v4/section-intro"
import { v4Contact } from "@/content/v4/site"
import { rendersPreviewHref } from "@/content/v4/renders"
import { firstName, isPaid, loadJob, previewCookie, safeEqual } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Your render previews | Scalr" },
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }

export default async function RenderPreviewPage({ params, searchParams }: Props) {
  const { id } = await params
  const { k } = await searchParams
  if (k && /^[0-9]{8}-[0-9a-f]{8}$/.test(id)) redirect(rendersPreviewHref(id, k))
  const key = (await cookies()).get(previewCookie(id))?.value || ""
  const job = await loadJob(id)
  if (!job || !safeEqual(key, job.key) || job.previews.length === 0) notFound()

  const paid = isPaid(job)
  const src = (i: number, full = false) => `/api/renders/file?job=${job.id}&i=${i}${full ? "&full=1" : ""}`
  const first = firstName(job.client.name)

  return (
    <div className="sk-container pt-[124px] pb-16 min-[810px]:pt-[150px]">
      <div className="flex flex-col gap-6">
        <BracketLabel>{paid ? "Your renders" : "Preview"}</BracketLabel>
        <h1 className="sk-h1 max-w-[900px]">
          {paid ? `Thanks ${first}, your files are ready` : `${first}, here are your render previews`}
        </h1>
        {job.message ? <p className="sk-lead max-w-[760px] text-sk-muted">{job.message}</p> : null}
      </div>

      <ul className="mt-12 grid gap-4 min-[1200px]:grid-cols-2">
        {job.previews.map((p, i) => (
          <li key={p.pathname} className="rounded-sk-large bg-sk-surface p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(i)} alt={`Render preview ${i + 1}: ${p.label}`} className="w-full rounded-sk-panel" />
            <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-3">
              <span className="sk-body text-sk-muted">
                {i + 1}. {p.label}
              </span>
              {paid ? (
                // A plain link, not next/link, so the full-size file isn't prefetched.
                <a
                  href={src(i, true)}
                  download
                  className="sk-label inline-flex min-h-[50px] min-w-[160px] items-center justify-center rounded-sk-button bg-sk-ink px-4 text-sk-paper transition-opacity hover:opacity-90 focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
                >
                  Download
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {!paid ? (
        <div className="mt-8 grid gap-6 rounded-sk-hero bg-sk-surface p-6 min-[810px]:grid-cols-[minmax(0,1fr)_auto] min-[810px]:items-center min-[810px]:p-10">
          <div className="flex flex-col gap-3">
            <h2 className="sk-h3">{job.price ? `Unlock the full files: ${job.price}` : "Unlock the full files"}</h2>
            <ul className="flex flex-col gap-2">
              {["Full resolution, no watermark", "Use on listings, signage and socials", "Changes first? Just reply to my email"].map((t) => (
                <li key={t} className="sk-body-l flex items-start gap-3">
                  <CheckCircle className="mt-0.5 size-5 shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            {job.paymentUrl ? (
              <Button href={job.paymentUrl} label="Pay securely" className="min-w-[260px] justify-center" />
            ) : (
              <Button href={v4Contact.mailto} label="Email Karan to pay" className="min-w-[260px] justify-center" />
            )}
            <p className="sk-small text-sk-muted">Card payment by Stripe. Files unlock here once paid.</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
