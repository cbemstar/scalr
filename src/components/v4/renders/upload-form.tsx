"use client"

/**
 * /renders — 6. Upload: drag-and-drop dropzone (Craftwork File Upload, adapted in
 * src/components/v4/craftwork/file-upload.tsx) beside the job details. Files upload straight to
 * private Vercel Blob storage as they're dropped (token from /api/renders/upload); the form then
 * posts the job to /api/renders/order. A ?pack= query (from the pack cards) preselects a pack.
 */
import { useEffect, useRef, useState } from "react"
import { upload } from "@vercel/blob/client"
import { UploadIcon } from "lucide-react"

import { TurnstileField } from "@/components/common/turnstile-field"
import { BRIEF_STORAGE_KEY } from "@/content/v4/render-brief"
import { rendersPacks, rendersUpload as u } from "@/content/v4/renders"
import { metaLead, metaMatch } from "@/lib/meta/pixel"
import { track } from "@/lib/track"
import { turnstileSiteKey } from "@/lib/turnstile-keys"
import { cn } from "@/lib/utils"

import { FileUpload, FileUploadDropzone, FileUploadList, type FileUploadUploadOptions } from "../craftwork/file-upload"
import { Reveal } from "../reveal"
import { SectionIntro } from "../section-intro"
import { OrderConfirmed } from "./order-confirmed"
import { SendButton, type SendState } from "./send-button"

const fieldCls =
  "w-full min-w-0 rounded-sk-pill bg-sk-bg px-4 py-3.5 text-[16px] leading-[1.4] text-sk-ink outline-none transition-shadow placeholder:text-sk-muted focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--sk-error)]"

type Uploaded = { url: string; pathname: string; name: string; size: number; contentType: string }
type Pack = "single" | "builder" | "developer" | "unsure"

const packOptions: { id: Pack; label: string }[] = [
  ...rendersPacks.packs.map((p) => ({ id: p.id, label: `${p.name} · ${p.price}` })),
  { id: "unsure", label: "Not sure yet" },
]

const SOURCE_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"] as const

/**
 * Landing page and ad tags for this visit. The first tagged landing in the tab is kept in
 * sessionStorage, so a visitor who clicks an ad and then browses still counts for that ad.
 */
function readSource(): Record<string, string> {
  const q = new URLSearchParams(window.location.search)
  const now: Record<string, string> = { page: window.location.pathname, referrer: document.referrer.slice(0, 300) }
  for (const k of SOURCE_KEYS) {
    const v = q.get(k)
    if (v) now[k] = v.slice(0, 160)
  }
  try {
    const saved = sessionStorage.getItem("scalr_render_source")
    if (saved) return { ...JSON.parse(saved), page: now.page }
    if (SOURCE_KEYS.some((k) => now[k])) sessionStorage.setItem("scalr_render_source", JSON.stringify(now))
  } catch {
    // Storage blocked: use this page's tags only.
  }
  return now
}

const TURNSTILE_SITE_KEY = turnstileSiteKey()

/** What to tell the visitor when the server names a field it couldn't accept. */
const FIELD_MESSAGES: Record<string, string> = {
  name: "Please check your name.",
  email: "Please check your email address.",
  notes: "Your notes are too long. Keep them under 4,000 characters, or attach them as a file.",
  files: "Your files didn't arrive. Please add them again.",
  turnstile: "The spam check didn't pass. Please try again.",
  terms: "Please tick the box to confirm you're buying for a business and agree to the terms.",
}

const safeName = (name: string) => name.replace(/[^\w.\-]+/g, "-").slice(-120) || "file"

export function RendersUploadForm() {
  const [files, setFiles] = useState<File[]>([])
  const uploaded = useRef(new Map<File, Uploaded>())
  const [pending, setPending] = useState(0)
  const [rejects, setRejects] = useState<string[]>([])
  const [pack, setPack] = useState<Pack>("unsure")
  const [values, setValues] = useState({ name: "", email: "", business: "", notes: "", company: "" })
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<SendState | "done">("idle")
  const busy = state === "sending" || state === "landed" || state === "sent"
  /** A spam check token works once, so a failed send mounts a fresh check. */
  const [checkRound, setCheckRound] = useState(0)
  /** What went through, for the thank-you panel. */
  const [receipt, setReceipt] = useState<{ files: number; pack: string; email: string; reference?: string } | null>(null)
  const [formError, setFormError] = useState("")
  const successRef = useRef<HTMLHeadingElement>(null)
  const trackedFiles = useRef(false)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileFailed, setTurnstileFailed] = useState(false)

  useEffect(() => {
    readSource() // keeps the ad tags of the landing page for the rest of the visit
    const q = new URLSearchParams(window.location.search).get("pack")
    if (q && packOptions.some((p) => p.id === q)) setPack(q as Pack)
    // A brief built on /renders/what-to-send waits in this tab; it only fills an empty notes box.
    try {
      const brief = sessionStorage.getItem(BRIEF_STORAGE_KEY)
      if (brief) setValues((s) => (s.notes ? s : { ...s, notes: brief.slice(0, 4000) }))
    } catch {
      // Storage blocked: the notes box starts empty.
    }
  }, [])

  useEffect(() => {
    // The thank-you panel is shorter than the form, so bring it into view from the Send button.
    if (state === "done") {
      successRef.current?.focus({ preventScroll: true })
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      document.getElementById("upload")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    }
  }, [state])

  async function onUpload(accepted: File[], { onProgress, onSuccess, onError }: FileUploadUploadOptions) {
    if (!trackedFiles.current) {
      trackedFiles.current = true
      track("render_files_added", { count: accepted.length })
    }
    setPending((n) => n + accepted.length)
    await Promise.all(
      accepted.map(async (file) => {
        try {
          const folder = crypto.randomUUID().slice(0, 8)
          const blob = await upload(`renders/uploads/${folder}/${safeName(file.name)}`, file, {
            access: "private",
            handleUploadUrl: "/api/renders/upload",
            multipart: file.size > 8 * 1024 * 1024,
            onUploadProgress: (e) => onProgress(file, e.percentage),
          })
          uploaded.current.set(file, {
            url: blob.url,
            pathname: blob.pathname,
            name: file.name,
            size: file.size,
            contentType: file.type || blob.contentType || "",
          })
          onSuccess(file)
        } catch (err) {
          onError(file, err instanceof Error ? err : new Error("Upload failed"))
        } finally {
          setPending((n) => n - 1)
        }
      })
    )
  }

  function set<K extends keyof typeof values>(k: K, v: string) {
    setValues((s) => ({ ...s, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    const next: Record<string, string> = {}
    if (!values.name.trim()) next.name = "Please add your name."
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "Please add an email I can send previews to."
    const ready = files.map((f) => uploaded.current.get(f)).filter((x): x is Uploaded => Boolean(x))
    if (TURNSTILE_SITE_KEY && !turnstileToken)
      next.turnstile = turnstileFailed
        ? "The spam check couldn't load. Refresh the page and try again, or email your plans to karan@scalr.co.nz."
        : "Please wait a moment for the spam check."
    if (!terms) next.terms = FIELD_MESSAGES.terms
    if (ready.length === 0) next.files = "Add at least one plan, sketch or photo."
    else if (pending > 0) next.files = "Wait for your files to finish uploading."
    setErrors(next)
    if (Object.values(next).some(Boolean)) return

    setState("sending")
    setFormError("")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    const started = Date.now()
    const meta = metaMatch()
    try {
      const res = await fetch("/api/renders/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, terms, pack, files: ready, source: readSource(), turnstileToken: turnstileToken ?? "", meta }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { fields?: string[] }
        const named = (data.fields ?? []).map((f) => FIELD_MESSAGES[f]).filter(Boolean)
        if (named.length > 0) {
          setState("error")
          setCheckRound((n) => n + 1)
          setFormError(named.join(" "))
          return
        }
        throw new Error(String(res.status))
      }
      track("generate_lead", { form: "renders", pack, files: ready.length, page: window.location.pathname })
      if (!values.company) metaLead("renders", meta)
      try {
        sessionStorage.removeItem(BRIEF_STORAGE_KEY)
      } catch {
        // Storage blocked: nothing was kept.
      }
      const data = (await res.json().catch(() => ({}))) as { id?: string }
      setReceipt({
        files: ready.length,
        pack: packOptions.find((p) => p.id === pack)?.label.split(" · ")[0] ?? "Not sure yet",
        email: values.email.trim(),
        reference: data.id,
      })
      // The order is in. Let a very quick send finish closing, then show the tick and open out.
      await wait(reduced ? 0 : Math.max(600 - (Date.now() - started), 0))
      setState("landed")
      await wait(reduced ? 0 : 480)
      setState("sent")
      await wait(1200)
      setState("done")
    } catch {
      setState("error")
      setCheckRound((n) => n + 1)
      setFormError("That didn't go through. Your files and details are still here, so please try again. If it keeps happening, email karan@scalr.co.nz.")
    }
  }

  return (
    <section id="upload" aria-labelledby="upload-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={u.label} title={u.title} lead={u.lead} titleId="upload-title" />
      <Reveal className="mt-12 min-[1200px]:mt-16">
        <div className="rounded-sk-hero bg-sk-surface p-2">
          {state === "done" ? (
            <OrderConfirmed
              ref={successRef}
              title={u.success.title}
              body={u.success.body}
              next={u.success.next}
              email={receipt?.email ?? values.email.trim()}
              files={receipt?.files ?? files.length}
              pack={receipt?.pack ?? "Not sure yet"}
              reference={receipt?.reference}
            />
          ) : (
            <form noValidate onSubmit={onSubmit} className="grid gap-2 min-[1200px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              {/* Files: on desktop the dropzone stays in view while the details beside it scroll */}
              <div
                inert={busy}
                className={cn(
                  "flex flex-col gap-4 rounded-sk-panel bg-sk-surface-2 p-4 transition-opacity duration-300 min-[810px]:p-6 min-[1200px]:sticky min-[1200px]:top-[112px] min-[1200px]:self-start",
                  busy && "opacity-50"
                )}
              >
                <FileUpload
                  multiple
                  value={files}
                  onValueChange={setFiles}
                  maxFiles={u.maxFiles}
                  maxSize={u.maxSizeMb * 1024 * 1024}
                  accept={u.accept}
                  onFileReject={(file, message) => setRejects((r) => [...r, `${file.name}: ${message}`])}
                  onUpload={onUpload}
                >
                  <FileUploadDropzone
                    aria-describedby="upload-hint"
                    aria-invalid={errors.files ? true : undefined}
                    onClick={() => setRejects([])}
                    onDragEnter={() => setRejects([])}
                    className={cn(
                      "min-h-[280px] gap-3 rounded-sk-large border-2 bg-sk-surface px-6 py-10 min-[810px]:min-h-[340px] min-[1200px]:min-h-[460px] min-[1200px]:gap-4",
                      errors.files && "border-sk-error"
                    )}
                  >
                    <span className="flex size-14 items-center justify-center rounded-full bg-sk-ink text-white min-[1200px]:size-20">
                      <UploadIcon className="size-6 min-[1200px]:size-8" aria-hidden="true" />
                    </span>
                    <p className="sk-h5 text-sk-ink min-[1200px]:text-[28px]">Drop your plans here</p>
                    <p className="sk-body">or click to browse</p>
                    <p id="upload-hint" className="sk-small max-w-[360px]">
                      {u.acceptLabel}. Up to {u.maxFiles} files, {u.maxSizeMb} MB each.
                    </p>
                  </FileUploadDropzone>
                  <FileUploadList className="max-h-[320px] overflow-y-auto min-[1200px]:max-h-[220px]" />
                </FileUpload>
                {errors.files ? (
                  <p role="alert" className="sk-small text-sk-error">
                    {errors.files}
                  </p>
                ) : null}
                {rejects.length > 0 ? (
                  <ul role="alert" className="sk-small flex flex-col gap-1 text-sk-error">
                    {rejects.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                ) : null}
                <p className="sk-small text-sk-muted">{u.privacy}</p>
              </div>

              {/* Details */}
              <div className="relative flex flex-col gap-5 p-4 min-[810px]:p-8">
                <div inert={busy} className={cn("flex flex-col gap-5 transition-opacity duration-300", busy && "opacity-50")}>
                <div className="grid gap-5 min-[810px]:grid-cols-2">
                  <div>
                    <label htmlFor="r-name" className="sk-body mb-2 block">
                      Your name
                    </label>
                    <input
                      id="r-name"
                      autoComplete="name"
                      className={fieldCls}
                      value={values.name}
                      onChange={(e) => set("name", e.target.value)}
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "r-name-error" : undefined}
                    />
                    {errors.name ? (
                      <p id="r-name-error" className="sk-small mt-1.5 text-sk-error">
                        {errors.name}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="r-email" className="sk-body mb-2 block">
                      Email
                    </label>
                    <input
                      id="r-email"
                      type="email"
                      autoComplete="email"
                      className={fieldCls}
                      value={values.email}
                      onChange={(e) => set("email", e.target.value)}
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "r-email-error" : undefined}
                    />
                    {errors.email ? (
                      <p id="r-email-error" className="sk-small mt-1.5 text-sk-error">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div>
                  <label htmlFor="r-business" className="sk-body mb-2 block">
                    Business <span className="text-sk-muted">(optional)</span>
                  </label>
                  <input
                    id="r-business"
                    autoComplete="organization"
                    className={fieldCls}
                    value={values.business}
                    onChange={(e) => set("business", e.target.value)}
                  />
                </div>
                <fieldset>
                  <legend className="sk-body mb-2">Pack</legend>
                  <div className="flex flex-wrap gap-2">
                    {packOptions.map((p) => (
                      <label
                        key={p.id}
                        className={cn(
                          "sk-small cursor-pointer rounded-sk-pill px-3 py-2.5 transition-colors has-[:focus-visible]:shadow-[inset_0_0_0_2px_var(--sk-accent)]",
                          pack === p.id ? "bg-sk-ink text-white" : "bg-sk-bg text-sk-ink hover:bg-sk-line"
                        )}
                      >
                        <input
                          type="radio"
                          name="pack"
                          value={p.id}
                          checked={pack === p.id}
                          onChange={() => setPack(p.id)}
                          className="sr-only"
                        />
                        {p.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="r-notes" className="sk-body mb-2 block">
                    What are you after?
                  </label>
                  <textarea
                    id="r-notes"
                    rows={5}
                    className={cn(fieldCls, "min-h-[140px] resize-y")}
                    placeholder={u.notePlaceholder}
                    value={values.notes}
                    maxLength={4000}
                    onChange={(e) => set("notes", e.target.value)}
                  />
                </div>
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor="r-company">Company website</label>
                  <input
                    id="r-company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.company}
                    onChange={(e) => set("company", e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="r-terms" className="sk-small flex cursor-pointer items-start gap-3 text-sk-ink">
                    <input
                      id="r-terms"
                      type="checkbox"
                      checked={terms}
                      aria-invalid={errors.terms ? true : undefined}
                      aria-describedby={errors.terms ? "r-terms-error" : undefined}
                      onChange={(e) => {
                        setTerms(e.target.checked)
                        if (errors.terms) setErrors((er) => ({ ...er, terms: "" }))
                      }}
                      className="mt-0.5 size-5 shrink-0 accent-[var(--sk-ink)]"
                    />
                    <span>
                      I&apos;m buying for a business and agree to the{" "}
                      <a href="/renders/terms" target="_blank" rel="noopener" className="underline">
                        render terms
                      </a>
                      .
                    </span>
                  </label>
                  {errors.terms ? (
                    <p id="r-terms-error" role="alert" className="sk-small mt-2 text-sk-error">
                      {errors.terms}
                    </p>
                  ) : null}
                </div>
                </div>
                {TURNSTILE_SITE_KEY ? <TurnstileField
                    key={checkRound}
                    siteKey={TURNSTILE_SITE_KEY}
                    onToken={(t) => {
                      setTurnstileToken(t)
                      if (t) setTurnstileFailed(false)
                    }}
                    onError={() => setTurnstileFailed(true)}
                  /> : null}
                {errors.turnstile ? (
                  <p role="alert" className="sk-small text-sk-error">
                    {errors.turnstile}
                  </p>
                ) : null}
                <SendButton state={state} uploading={pending > 0} describedBy="r-send-note" />
                <p role="status" className="sr-only">
                  {state === "sending"
                    ? "Sending your plans. Keep this page open."
                    : state === "landed" || state === "sent"
                      ? "Your plans arrived."
                      : ""}
                </p>
                {formError ? (
                  <p role="alert" className="sk-small text-sk-error">
                    {formError}
                  </p>
                ) : null}
                <p id="r-send-note" className="sk-small text-sk-muted">
                  {state === "sending" ? (
                    "Keep this page open until you see the tick."
                  ) : (
                    <>No payment now. Single home is paid when you approve the previews. Builder and developer packs take a 50% deposit once I&apos;ve confirmed your brief.</>
                  )}
                </p>
              </div>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  )
}
