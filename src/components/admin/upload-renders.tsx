"use client"

/**
 * Karan's own finished renders. Files go straight to private storage under renders/finals/<job>/
 * through /api/renders/admin-upload, which only signs uploads for a signed-in browser, and are
 * added to the job as drafts as soon as they've all arrived.
 */
import { upload } from "@vercel/blob/client"
import { Upload } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { sendAdminForm } from "./action-form"
import { useToast } from "./toast"

const TYPES = ["image/png", "image/jpeg", "image/webp", "image/tiff"]
const MAX_FILES = 20
const MAX_BYTES = 200 * 1024 * 1024

type Row = { key: string; name: string; progress: number; pathname?: string; error?: string }

const safeName = (name: string) => name.replace(/[^\w.\-]+/g, "-").slice(-120) || "render"

export function UploadRenders({ jobId }: { jobId: string }) {
  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const router = useRouter()
  const toast = useToast()

  // Closing the tab part-way would lose the upload, so the browser asks first.
  useEffect(() => {
    if (!busy) return
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", ask)
    return () => window.removeEventListener("beforeunload", ask)
  }, [busy])

  async function attach(done: Row[]) {
    const form = new FormData()
    form.set("action", "attach")
    for (const r of done) {
      form.append("pathname", r.pathname!)
      form.append("name", r.name)
    }
    const reply = await sendAdminForm(`/api/renders/admin?job=${jobId}`, form)
    if (reply.tone !== "bad") {
      const added = new Set(done.map((r) => r.key))
      setRows((all) => all.filter((r) => !added.has(r.key)))
    }
    toast({ message: reply.message, tone: reply.tone })
    router.refresh()
  }

  async function add(list: FileList | null) {
    if (!list?.length || busy) return
    const files = Array.from(list).slice(0, MAX_FILES)
    if (list.length > MAX_FILES) toast({ message: `Only the first ${MAX_FILES} files were taken. Add the rest after.`, tone: "warn" })
    const start: Row[] = files.map((f, i) => ({
      key: `${Date.now()}-${i}`,
      name: f.name,
      progress: 0,
      error: !TYPES.includes(f.type) ? "Not a PNG, JPG, WebP or TIFF" : f.size > MAX_BYTES ? "Over 200 MB" : undefined,
    }))
    setRows((all) => [...all.filter((r) => !r.error), ...start])
    setBusy(true)
    const update = (key: string, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)))
    const finished = await Promise.all(
      files.map(async (file, i): Promise<Row | null> => {
        const row = start[i]
        if (row.error) return null
        try {
          const blob = await upload(`renders/finals/${jobId}/${safeName(file.name)}`, file, {
            access: "private",
            handleUploadUrl: "/api/renders/admin-upload",
            multipart: file.size > 8 * 1024 * 1024,
            onUploadProgress: (e) => update(row.key, { progress: e.percentage }),
          })
          const done = { ...row, progress: 100, pathname: blob.pathname }
          update(row.key, done)
          return done
        } catch (err) {
          update(row.key, { error: err instanceof Error ? err.message : "The upload failed" })
          return null
        }
      })
    )
    const done = finished.filter((r): r is Row => r !== null)
    if (done.length) await attach(done)
    setBusy(false)
  }

  /** Uploaded, but adding them to the job didn't work. */
  const stranded = busy ? [] : rows.filter((r) => r.pathname)

  return (
    <div className="ad-stack mt-4">
      <label
        className="ad-drop"
        data-over={over}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          void add(e.dataTransfer.files)
        }}
      >
        <Upload aria-hidden="true" className="size-5" />
        <span className="font-semibold">{busy ? "Uploading. Keep this page open" : "Drop your renders here, or choose files"}</span>
        <span className="ad-muted ad-small">PNG, TIFF, JPG or WebP at full size, up to 200 MB each</span>
        <input
          type="file"
          accept={TYPES.join(",")}
          multiple
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const files = e.target.files
            void add(files)
            e.target.value = ""
          }}
        />
      </label>
      {rows.length ? (
        <ul className="ad-files" aria-label="Uploads">
          {rows.map((r) => (
            <li key={r.key}>
              <span className="min-w-0">{r.name}</span>
              <span className={r.error ? "font-semibold text-sk-error" : "ad-muted ad-num"}>
                {r.error ?? (r.pathname ? "Uploaded" : `${Math.round(r.progress)}%`)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {stranded.length ? (
        <button type="button" className="ad-btn ad-btn--ink w-fit" onClick={() => void attach(stranded)}>
          Add {stranded.length} to the job
        </button>
      ) : null}
    </div>
  )
}
