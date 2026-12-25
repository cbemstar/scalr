"use client"

/**
 * The account check-up: the big picture, what's going well, and each problem as its own set of
 * fields. Pasting prepared lines ("problem | why it matters | what I'm doing | status") into a
 * problem's title fills in one problem per line.
 */
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react"
import { useRef, useState } from "react"

import { ActionForm, Submit } from "./action-form"
import { Field } from "./ui"

export type EditFinding = { key: string; id: string; title: string; meaning: string; action: string; status: string }

const MAX = 20
let made = 0
const blank = (): EditFinding => ({ key: `new-${++made}`, id: "", title: "", meaning: "", action: "", status: "next" })

export function CheckupEditor({
  endpoint,
  summary,
  wins,
  findings: saved,
  statuses,
  published,
  first,
  hasEmail,
}: {
  endpoint: string
  summary: string
  wins: string
  findings: EditFinding[]
  statuses: [string, string][]
  published: boolean
  /** The client's first name. */
  first: string
  hasEmail: boolean
}) {
  const [findings, setFindings] = useState(saved)
  // A status saved in the list above replaces the one here, so saving this form can't undo it.
  const savedStatuses = saved.map((f) => `${f.id}:${f.status}`).join("|")
  const [seen, setSeen] = useState(savedStatuses)
  if (seen !== savedStatuses) {
    const before = new Map(seen.split("|").map((s) => s.split(":") as [string, string]))
    setSeen(savedStatuses)
    setFindings((all) =>
      all.map((f) => {
        const now = saved.find((s) => s.id === f.id)
        return now && before.get(f.id) !== now.status ? { ...f, status: now.status } : f
      })
    )
  }
  const list = useRef<HTMLOListElement>(null)
  const edit = (key: string, patch: Partial<EditFinding>) => setFindings((all) => all.map((f) => (f.key === key ? { ...f, ...patch } : f)))

  const focusTitle = (i: number) =>
    window.requestAnimationFrame(() => list.current?.querySelectorAll<HTMLInputElement>('input[name="finding-title"]')[i]?.focus())

  const move = (i: number, by: number) =>
    setFindings((all) => {
      const next = [...all]
      const [f] = next.splice(i, 1)
      next.splice(i + by, 0, f)
      return next
    })

  function onPaste(e: React.ClipboardEvent, key: string) {
    const lines = e.clipboardData
      .getData("text")
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim())
      .filter(Boolean)
    if (!lines.some((l) => l.includes("|"))) return
    e.preventDefault()
    const pasted = lines.map((line) => {
      const [title = "", meaning = "", action = "", status = ""] = line.split("|").map((p) => p.trim())
      const known = statuses.some(([id]) => id === status.toLowerCase())
      return { ...blank(), title, meaning, action, status: known ? status.toLowerCase() : "next" }
    })
    setFindings((all) => all.flatMap((f) => (f.key === key ? (f.title ? [f, ...pasted] : pasted) : [f])).slice(0, MAX))
  }

  return (
    <ActionForm endpoint={endpoint} action="audit" className="ad-form">
      <Field id="summary" label="The big picture" hint="Two or three plain sentences.">
        <textarea id="summary" name="summary" className="ad-input" maxLength={1500} defaultValue={summary} aria-describedby="summary-hint" />
      </Field>
      <Field id="wins" label="Going well" hint="One per line, up to 12.">
        <textarea id="wins" name="wins" className="ad-input" defaultValue={wins} aria-describedby="wins-hint" />
      </Field>

      <div className="ad-field">
        <h3 className="ad-h3">What you&apos;re fixing</h3>
        <p className="ad-hint">Most important first. You can paste lines written as problem | why it matters | what you&apos;re doing | status.</p>
      </div>
      <input type="hidden" name="has-findings" value="1" />
      <ol className="ad-stack" ref={list}>
        {findings.map((f, i) => (
          <li key={f.key} className="ad-finding">
            <div className="ad-finding-head">
              <span className="font-semibold">Problem {i + 1}</span>
              <span className="flex">
                <button type="button" className="ad-btn ad-btn--quiet ad-btn--icon" aria-label={`Move problem ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="ad-btn ad-btn--quiet ad-btn--icon"
                  aria-label={`Move problem ${i + 1} down`}
                  disabled={i === findings.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="ad-btn ad-btn--quiet ad-btn--icon"
                  aria-label={`Remove problem ${i + 1}`}
                  onClick={() => {
                    setFindings((all) => all.filter((x) => x.key !== f.key))
                    focusTitle(Math.max(i - 1, 0))
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              </span>
            </div>
            <input type="hidden" name="finding-id" value={f.id} />
            <div className="ad-fields ad-fields--2">
              <Field id={`${f.key}-title`} label="The problem">
                <input
                  id={`${f.key}-title`}
                  name="finding-title"
                  className="ad-input"
                  maxLength={160}
                  value={f.title}
                  placeholder="Bookings aren't being counted"
                  onChange={(e) => edit(f.key, { title: e.target.value })}
                  onPaste={(e) => onPaste(e, f.key)}
                  onKeyDown={(e) => {
                    // Enter would press the first button and save half a check-up.
                    if (e.key === "Enter") e.preventDefault()
                  }}
                />
              </Field>
              <Field id={`${f.key}-status`} label="Where it's up to">
                <select id={`${f.key}-status`} name="finding-state" className="ad-input" value={f.status} onChange={(e) => edit(f.key, { status: e.target.value })}>
                  {statuses.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id={`${f.key}-meaning`} label="Why it matters to them">
                <textarea
                  id={`${f.key}-meaning`}
                  name="finding-meaning"
                  className="ad-input"
                  maxLength={400}
                  value={f.meaning}
                  onChange={(e) => edit(f.key, { meaning: e.target.value })}
                />
              </Field>
              <Field id={`${f.key}-action`} label="What you're doing">
                <textarea
                  id={`${f.key}-action`}
                  name="finding-action"
                  className="ad-input"
                  maxLength={400}
                  value={f.action}
                  onChange={(e) => edit(f.key, { action: e.target.value })}
                />
              </Field>
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="ad-btn ad-btn--line w-fit"
        disabled={findings.length >= MAX}
        onClick={() => {
          setFindings((all) => [...all, blank()])
          focusTitle(findings.length)
        }}
      >
        <Plus aria-hidden="true" />
        Add a problem
      </button>

      <div className="ad-actions border-t border-sk-line pt-4">
        <Submit name="publish" value="0" look={published ? "ink" : "line"} busyText="Saving">
          {published ? "Save changes" : "Save draft"}
        </Submit>
        <Submit name="publish" value="1" look={published ? "line" : "ink"} busyText="Publishing">
          {published ? "Publish again" : "Publish on the dashboard"}
        </Submit>
        <Submit
          name="publish"
          value="email"
          look="line"
          busyText="Publishing and emailing"
          disabled={!hasEmail}
          confirm={{ title: `Publish the check-up and email ${first}?`, body: "It shows on their dashboard straight away and the email goes out now.", yes: "Publish and email" }}
        >
          Publish and email {first}
        </Submit>
      </div>
    </ActionForm>
  )
}
