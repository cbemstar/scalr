"use client"

/**
 * Karan's uploader for his own finished renders (the studio page). Files go straight to private
 * Blob storage under renders/finals/<job>/ through /api/renders/admin-upload, which only signs
 * uploads for a browser signed in to the review page. Then they're attached to the job as drafts
 * and the browser goes back to the job's review page.
 */
import { useState } from "react"
import { upload } from "@vercel/blob/client"

import { Button } from "../button"

const safeName = (name: string) => name.replace(/[^\w.\-]+/g, "-").slice(-120) || "render"

type Row = { name: string; progress: number; pathname?: string; error?: string }

export function RendersStudioUpload({ jobId }: { jobId: string }) {
  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function onFiles(list: FileList | null) {
    if (!list?.length) return
    setError("")
    setBusy(true)
    const files = Array.from(list).slice(0, 20)
    const start = rows.length
    setRows((r) => [...r, ...files.map((f) => ({ name: f.name, progress: 0 }))])
    const update = (i: number, patch: Partial<Row>) => setRows((r) => r.map((row, n) => (n === start + i ? { ...row, ...patch } : row)))
    await Promise.all(
      files.map(async (file, i) => {
        try {
          const blob = await upload(`renders/finals/${jobId}/${safeName(file.name)}`, file, {
            access: "private",
            handleUploadUrl: "/api/renders/admin-upload",
            multipart: file.size > 8 * 1024 * 1024,
            onUploadProgress: (e) => update(i, { progress: e.percentage }),
          })
          update(i, { progress: 100, pathname: blob.pathname })
        } catch (err) {
          update(i, { error: err instanceof Error ? err.message : "Upload failed" })
        }
      })
    )
    setBusy(false)
  }

  async function attach() {
    const done = rows.filter((r) => r.pathname)
    if (!done.length) return
    setBusy(true)
    const form = new FormData()
    form.set("action", "attach")
    for (const r of done) {
      form.append("pathname", r.pathname!)
      form.append("name", r.name)
    }
    const res = await fetch(`/api/renders/admin?job=${jobId}`, { method: "POST", body: form })
    if (res.ok) {
      window.location.href = `/api/renders/admin?job=${jobId}`
      return
    }
    setBusy(false)
    setError("Couldn't add them to the job. Check you're signed in to the review page, then try again.")
  }

  const ready = rows.filter((r) => r.pathname).length

  return (
    <div className="flex flex-col gap-6">
      <label className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-3 rounded-sk-large border-2 border-dashed border-sk-line bg-sk-surface p-10 text-center transition-colors hover:bg-sk-surface-2 has-[:focus-visible]:shadow-[inset_0_0_0_2px_var(--sk-accent)]">
        <span className="sk-h5">Choose your finished renders</span>
        <span className="sk-body text-sk-muted">PNG, TIFF, JPG or WebP at full resolution (4K or more), up to 200 MB each</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/tiff"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            void onFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </label>
      {rows.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {rows.map((r, i) => (
            <li key={`${r.name}-${i}`} className="sk-body flex items-center justify-between gap-4 rounded-sk-panel bg-sk-surface px-4 py-3">
              <span className="truncate">{r.name}</span>
              <span className={r.error ? "text-sk-error" : "text-sk-muted"}>{r.error ? r.error : r.pathname ? "Uploaded" : `${Math.round(r.progress)}%`}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p role="alert" className="sk-small text-sk-error">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="button"
          onClick={() => void attach()}
          disabled={busy || ready === 0}
          label={busy ? "Working…" : `Add ${ready || ""} to the job`.replace("  ", " ")}
          className="justify-center disabled:opacity-60"
        />
        <a className="sk-body underline" href={`/api/renders/admin?job=${jobId}`}>
          Back to the job
        </a>
      </div>
    </div>
  )
}
