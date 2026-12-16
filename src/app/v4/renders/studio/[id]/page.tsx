/**
 * /renders/studio/<id> — Karan uploads his own finished renders for a job. The page itself holds
 * nothing private: uploads and attaching only work for a browser signed in to the review page
 * (the admin cookie, sent to /api/renders/*). Not indexed.
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { RendersStudioUpload } from "@/components/v4/renders/studio-upload"
import { BracketLabel } from "@/components/v4/section-intro"

export const metadata: Metadata = {
  title: { absolute: "Upload renders | Scalr" },
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ id: string }> }

export default async function RenderStudioPage({ params }: Props) {
  const { id } = await params
  if (!/^[0-9]{8}-[0-9a-f]{8}$/.test(id)) notFound()
  return (
    <div className="sk-container pt-[124px] pb-16 min-[810px]:pt-[150px]">
      <div className="flex max-w-[760px] flex-col gap-6">
        <BracketLabel>Job {id}</BracketLabel>
        <h1 className="sk-h2">Upload your renders</h1>
        <p className="sk-lead text-sk-muted">
          These are the files the client downloads after paying, so upload them at full resolution. They show up as
          drafts on the job, ready to publish.
        </p>
        <RendersStudioUpload jobId={id} />
      </div>
    </div>
  )
}
