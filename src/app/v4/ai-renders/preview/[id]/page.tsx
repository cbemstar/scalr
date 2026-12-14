/**
 * /ai-renders/preview/<id>?k=<key> — a client's private preview page: Karan's message, the
 * watermarked previews he approved, the price and the pay button. Once the job is marked paid,
 * the same page offers the full-resolution downloads. Not indexed; wrong keys show a 404.
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Button } from "@/components/v4/button"
import { CheckCircle } from "@/components/v4/icons"
import { BracketLabel } from "@/components/v4/section-intro"
import { v4Contact } from "@/content/v4/site"
import { loadJob, safeEqual } from "@/lib/v4/renders"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Your render previews | Scalr" },
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }

export default async function RenderPreviewPage({ params, searchParams }: Props) {
  const { id } = await params
  const { k = "" } = await searchParams
  const job = await loadJob(id)
  if (!job || !safeEqual(k, job.key) || job.previews.length === 0) notFound()

  const paid = job.status === "paid" || job.status === "delivered"
  const src = (i: number, full = false) =>
    `/api/renders/file?job=${job.id}&i=${i}&k=${encodeURIComponent(k)}${full ? "&full=1" : ""}`
  const first = job.client.name.split(" ")[0]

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
              {paid ? <Button href={src(i, true)} label="Download" className="min-w-[160px]" /> : null}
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
