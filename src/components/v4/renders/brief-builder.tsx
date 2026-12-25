"use client"

/**
 * /renders/what-to-send — brief builder. Pick views, tick the files you have, and the panel shows
 * what each view still needs and writes a plain-text brief. The text is kept in sessionStorage, and
 * the upload form puts it in the notes box. It leaves the browser only when that form is sent.
 */
import { useEffect, useState } from "react"

import {
  BRIEF_STORAGE_KEY,
  briefBuilder as c,
  briefFiles,
  briefUses,
  briefViews,
  type BriefFileId,
} from "@/content/v4/render-brief"
import { rendersRoute } from "@/content/v4/renders"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Button } from "../button"
import { CheckCircle } from "../icons"
import { SectionIntro } from "../section-intro"

const fileName = (id: BriefFileId) => briefFiles.find((f) => f.id === id)?.name ?? id
/** "Front elevation" reads as "front elevation" inside a sentence. */
const inline = (ids: BriefFileId[]) => ids.map((id) => fileName(id).replace(/^./, (l) => l.toLowerCase())).join(", ")

export function BriefBuilder() {
  const [views, setViews] = useState<string[]>([])
  const [files, setFiles] = useState<BriefFileId[]>([])
  const [uses, setUses] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle")

  function toggle<T>(list: T[], set: (next: T[]) => void, item: T) {
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item])
    setCopy("idle")
  }

  const chosen = briefViews
    .filter((v) => views.includes(v.id))
    .map((v) => ({
      ...v,
      missing: v.needs.filter((id) => !files.includes(id)),
      extra: v.helps.filter((id) => !files.includes(id)),
    }))
  const have = briefFiles.filter((f) => files.includes(f.id))
  const toCome = briefFiles.filter((f) => chosen.some((v) => v.missing.includes(f.id)))

  const text = [
    `Views: ${chosen.map((v) => v.name).join(", ")}`,
    have.length > 0 ? `Sending: ${have.map((f) => f.name).join(", ")}` : "",
    toCome.length > 0 ? `Don't have yet: ${toCome.map((f) => f.name).join(", ")}` : "",
    uses.length > 0 ? `For: ${uses.join(", ")}` : "",
    notes.trim() ? `Notes: ${notes.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n")

  // Kept as it changes, so any link to the upload form carries it.
  const kept = chosen.length > 0 ? text : ""
  useEffect(() => {
    if (!kept) return
    try {
      sessionStorage.setItem(BRIEF_STORAGE_KEY, kept)
    } catch {
      // Storage blocked: the form opens empty and the brief can still be copied from here.
    }
  }, [kept])

  useEffect(() => {
    if (copy !== "done") return
    const t = setTimeout(() => setCopy("idle"), 2000)
    return () => clearTimeout(t)
  }, [copy])

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(text)
      setCopy("done")
    } catch {
      setCopy("failed")
    }
  }

  return (
    <section id="brief" aria-labelledby="brief-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="brief-title" />
      <div className="mt-10 grid gap-2 rounded-sk-hero bg-sk-surface p-2 min-[1200px]:mt-16 min-[1200px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-9 p-4 min-[810px]:p-8">
          <fieldset>
            <legend className="sk-h6 mb-4">{c.views}</legend>
            <div className="flex flex-wrap gap-2">
              {briefViews.map((v) => (
                <Chip key={v.id} label={v.name} checked={views.includes(v.id)} onChange={() => toggle(views, setViews, v.id)} />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="sk-h6 mb-2">{c.files}</legend>
            <div className="flex flex-col">
              {briefFiles.map((f) => (
                <label key={f.id} className="flex cursor-pointer items-center gap-3 border-t border-sk-line py-3.5 first:border-t-0">
                  <input
                    type="checkbox"
                    checked={files.includes(f.id)}
                    onChange={() => toggle(files, setFiles, f.id)}
                    className="size-5 shrink-0 accent-[var(--sk-ink)]"
                  />
                  <span className="sk-body-l">{f.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="sk-h6 mb-4">{c.uses}</legend>
            <div className="flex flex-wrap gap-2">
              {briefUses.map((u) => (
                <Chip key={u} label={u} checked={uses.includes(u)} onChange={() => toggle(uses, setUses, u)} />
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="brief-notes" className="sk-h6 mb-4 block">
              {c.notes} <span className="text-sk-muted">(optional)</span>
            </label>
            <textarea
              id="brief-notes"
              rows={3}
              maxLength={1500}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value)
                setCopy("idle")
              }}
              placeholder={c.notesPlaceholder}
              className="min-h-[96px] w-full resize-y rounded-sk-pill bg-sk-bg px-4 py-3.5 text-[16px] leading-[1.4] text-sk-ink outline-none placeholder:text-sk-muted focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none"
            />
          </div>
        </div>

        <div className="sk-on-dark rounded-sk-large bg-sk-ink p-5 text-sk-paper min-[810px]:p-8 min-[1200px]:sticky min-[1200px]:top-[112px] min-[1200px]:self-start">
          <h3 className="sk-h5 text-white">{c.panel}</h3>
          <div aria-live="polite">
            {chosen.length === 0 ? (
              <p className="sk-body-l mt-3 text-sk-paper/75">{c.empty}</p>
            ) : (
              <ul className="mt-4">
                {chosen.map((v) => (
                  <li key={v.id} className="border-t border-sk-line-dark py-4 first:border-t-0">
                    <p className="flex items-start justify-between gap-4">
                      <span className="sk-h6 text-white">{v.name}</span>
                      {v.missing.length === 0 ? (
                        <span className="sk-small flex shrink-0 items-center gap-1.5 pt-1 text-sk-note">
                          <CheckCircle className="size-4" />
                          Enough to start
                        </span>
                      ) : null}
                    </p>
                    {v.missing.length > 0 ? <p className="sk-body mt-1 text-sk-paper/85">Still needs: {inline(v.missing)}</p> : null}
                    {v.extra.length > 0 ? <p className="sk-body mt-1 text-sk-paper/70">Would help: {inline(v.extra)}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {chosen.length > 0 ? (
            <>
              <pre className="ph-no-capture mt-3 rounded-sk-panel bg-white/10 p-4 font-[family-name:var(--sk-font-sans)] text-[15px] leading-[1.5] break-words whitespace-pre-wrap text-white">
                {text}
              </pre>
              <div className="mt-5 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
                <Button href={`${rendersRoute}#upload`} onClick={() => track("render_brief_used", { views: chosen.length, files: files.length })} label={c.use} variant="light" className="w-full min-[480px]:w-fit" />
                <Button
                  type="button"
                  onClick={copyBrief}
                  label={copy === "done" ? c.copied : c.copy}
                  className="w-full bg-transparent text-white ring-1 ring-white/30 ring-inset hover:bg-white/10 min-[480px]:w-fit"
                />
              </div>
              <p role="status" className={cn("sk-small text-sk-paper/85", copy === "failed" ? "mt-3" : "sr-only")}>
                {copy === "failed" ? c.copyFailed : copy === "done" ? c.copied : ""}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function Chip({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label
      className={cn(
        "sk-body cursor-pointer rounded-sk-pill px-4 py-2.5 transition-colors has-[:focus-visible]:shadow-[inset_0_0_0_2px_var(--sk-accent)]",
        checked ? "bg-sk-ink text-white has-[:focus-visible]:shadow-[0_0_0_3px_var(--sk-accent)]" : "bg-sk-bg text-sk-ink hover:bg-sk-line"
      )}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {label}
    </label>
  )
}
