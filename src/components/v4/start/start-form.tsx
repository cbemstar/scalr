"use client"

/**
 * "Start here" questionnaire: six short steps of tap-to-choose answers, then contact details.
 * On submit it POSTs to /api/start (brief emailed to Karan, answers saved privately) and shows
 * the visitor their likely first wins. If sending fails, the wins still show, with an email
 * fallback so the lead isn't lost.
 */
import { useId, useRef, useState } from "react"

import { startPage as P, startQuestions as Q, wins, type Option } from "@/content/v4/start"
import { v4Contact } from "@/content/v4/site"
import { metaLead, metaMatch } from "@/lib/meta/pixel"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Button } from "../button"

type Single = "industry" | "team" | "hours" | "accounts" | "ads" | "ai" | "timing" | "budget"
type Multi = "drains" | "email" | "jobs" | "worries"
type Text = "wish" | "name" | "contactEmail" | "business" | "website" | "phone"
type Values = Record<Single | Text, string> & Record<Multi, string[]>
type Key = keyof Values

const EMPTY: Values = {
  industry: "",
  team: "",
  hours: "",
  email: [],
  accounts: "",
  ads: "",
  ai: "",
  timing: "",
  budget: "",
  drains: [],
  jobs: [],
  worries: [],
  wish: "",
  name: "",
  contactEmail: "",
  business: "",
  website: "",
  phone: "",
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Fields on each step; `req` ones must be answered before moving on. */
const STEPS: { keys: Key[]; req: Key[] }[] = [
  { keys: ["industry", "team"], req: ["industry", "team"] },
  { keys: ["drains", "hours"], req: ["drains", "hours"] },
  {
    keys: ["email", "accounts", "jobs", "ads"],
    req: ["email", "accounts", "ads"],
  },
  { keys: ["ai", "worries"], req: ["ai"] },
  { keys: ["wish", "timing", "budget"], req: ["timing", "budget"] },
  {
    keys: ["name", "contactEmail", "business", "website", "phone"],
    req: ["name", "contactEmail"],
  },
]

const inputCls =
  "w-full min-w-0 rounded-sk-pill bg-sk-bg px-4 py-3.5 text-[16px] leading-[1.4] text-sk-ink outline-none transition-shadow placeholder:text-sk-muted focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--sk-error)]"

function errorsFor(step: number, v: Values): Partial<Record<Key, string>> {
  const e: Partial<Record<Key, string>> = {}
  for (const k of STEPS[step].req) {
    const val = v[k]
    if (Array.isArray(val) ? val.length === 0 : !val.trim()) e[k] = Array.isArray(val) ? P.pickOne : P.required
  }
  if (step === 5) {
    if (!v.name.trim()) e.name = P.contact.name.required
    if (!v.contactEmail.trim()) e.contactEmail = P.contact.email.required
    else if (!EMAIL_RE.test(v.contactEmail.trim())) e.contactEmail = P.contact.email.invalid
  }
  return e
}

function Choices({
  name,
  legend,
  options,
  value,
  multi,
  max,
  error,
  hint,
  onChange,
  id,
}: {
  name: Key
  legend: string
  options: readonly Option[]
  value: string | string[]
  multi?: boolean
  max?: number
  error?: string
  hint?: string
  onChange: (v: string | string[]) => void
  id: string
}) {
  const picked = (o: Option) => (multi ? (value as string[]).includes(o.id) : value === o.id)
  const full = multi && max !== undefined && (value as string[]).length >= max
  return (
    <fieldset
      id={`${id}-${name}`}
      tabIndex={-1}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-${name}-error` : hint ? `${id}-${name}-hint` : undefined}
      className="min-w-0 outline-none"
    >
      <legend className="sk-body-l mb-3 font-medium">{legend}</legend>
      {hint && (
        <p id={`${id}-${name}-hint`} className="sk-small -mt-1 mb-3 text-sk-muted">
          {hint}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = picked(o)
          const disabled = !on && full
          return (
            <label
              key={o.id}
              className={cn(
                "inline-flex cursor-pointer items-center rounded-sk-pill border px-4 py-2.5 text-[15px] leading-[1.35] transition-colors has-[:focus-visible]:shadow-[0_0_0_2px_var(--sk-accent)]",
                on ? "border-sk-ink bg-sk-ink text-white" : "border-sk-line bg-sk-bg text-sk-ink hover:border-sk-ink",
                disabled && "cursor-not-allowed opacity-40 hover:border-sk-line"
              )}
            >
              <input
                type={multi ? "checkbox" : "radio"}
                name={`${id}-${name}`}
                value={o.id}
                checked={on}
                disabled={disabled}
                className="sr-only"
                onChange={() => {
                  if (!multi) return onChange(o.id)
                  const cur = value as string[]
                  onChange(on ? cur.filter((x) => x !== o.id) : [...cur, o.id])
                }}
              />
              {o.label}
            </label>
          )
        })}
      </div>
      {error && (
        <p id={`${id}-${name}-error`} className="sk-small mt-2 text-sk-error">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export function StartForm() {
  const id = useId()
  const [step, setStep] = useState(0)
  const [v, setV] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<false | "sent" | "fallback">(false)
  const [honeypot, setHoneypot] = useState("")
  const cardRef = useRef<HTMLDivElement>(null)

  const set = (k: Key, val: string | string[]) => {
    const next = { ...v, [k]: val } as Values
    setV(next)
    if (errors[k]) setErrors(errorsFor(step, next))
  }

  const top = () => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })

  const go = async (dir: 1 | -1) => {
    if (dir === -1) return (setErrors({}), setStep(step - 1), top())
    const e = errorsFor(step, v)
    setErrors(e)
    const first = STEPS[step].keys.find((k) => e[k])
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus()
      return
    }
    if (step < STEPS.length - 1) return (setStep(step + 1), top())
    setSending(true)
    const meta = metaMatch()
    try {
      const res = await fetch("/api/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, company: honeypot, meta }),
      })
      if (res.ok) track("generate_lead", { form: "start", budget: v.budget || undefined })
      if (res.ok && !honeypot) metaLead("start", meta)
      setDone(res.ok ? "sent" : "fallback")
    } catch {
      setDone("fallback")
    } finally {
      setSending(false)
      top()
    }
  }

  const picks = v.drains.map((d) => wins[d]).filter(Boolean)

  if (done) {
    const mail = `${v4Contact.mailto}?subject=${encodeURIComponent("Start here")}&body=${encodeURIComponent(
      `Hi Karan,\n\nI'm ${v.name}${v.business ? ` from ${v.business}` : ""}. The jobs I'd most like help with: ${picks.map((p) => p.title).join(", ")}.\n\n${v.wish}`
    )}`
    return (
      <div ref={cardRef} role="status" className="scroll-mt-28 rounded-sk-button bg-sk-surface p-6 min-[810px]:p-10">
        <h2 className="sk-h3">{P.result.title}</h2>
        <p className="sk-body-l mt-3 max-w-[640px] text-sk-muted">
          {done === "sent" ? P.result.lead : P.result.fallback}
        </p>
        <ol className="mt-6 grid gap-4 min-[810px]:grid-cols-3">
          {picks.map((w, i) => (
            <li key={w.title} className="flex flex-col gap-2 rounded-sk-large bg-sk-bg p-5">
              <span className="sk-small text-sk-muted">First win {i + 1}</span>
              <h3 className="text-[20px] leading-[1.25] font-semibold tracking-[-0.01em]">{w.title}</h3>
              <p className="sk-body text-sk-muted">{w.body}</p>
            </li>
          ))}
        </ol>
        {done === "sent" && v4Contact.booking ? (
          <div className="mt-8">
            <p className="sk-body-l max-w-[640px]">{P.result.book}</p>
            <p className="sk-body mt-2 text-sk-muted">{P.result.bookTimes}</p>
            <iframe
              src={`${v4Contact.booking}${v4Contact.booking.includes("?") ? "&" : "?"}gv=true`}
              title={P.result.bookTitle}
              loading="lazy"
              className="mt-4 h-[640px] w-full rounded-sk-large border-0 bg-sk-bg"
            />
          </div>
        ) : done === "sent" ? (
          <p className="sk-body-l mt-6 max-w-[640px]">{P.result.next}</p>
        ) : (
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={mail} label="Email Karan" />
            <Button
              label="Try again"
              variant="light"
              className="border border-sk-line"
              onClick={() => setDone(false)}
            />
          </div>
        )}
        <p className="sk-body mt-4">
          Or call{" "}
          <a href={v4Contact.tel} className="underline underline-offset-4">
            {v4Contact.phone}
          </a>
        </p>
      </div>
    )
  }

  const err = (k: Key) => errors[k]
  const text = (
    k: Text,
    lbl: string,
    opts: {
      type?: string
      placeholder?: string
      auto?: string
      required?: boolean
    } = {}
  ) => (
    <div className="min-w-0">
      <label htmlFor={`${id}-${k}`} className="sk-body mb-2 block">
        {lbl}
        {opts.required && <span aria-hidden="true">*</span>}
      </label>
      <input
        id={`${id}-${k}`}
        type={opts.type ?? "text"}
        value={v[k]}
        placeholder={opts.placeholder}
        autoComplete={opts.auto}
        aria-invalid={err(k) ? true : undefined}
        aria-describedby={err(k) ? `${id}-${k}-error` : undefined}
        onChange={(e) => set(k, e.target.value)}
        className={inputCls}
      />
      {err(k) && (
        <p id={`${id}-${k}-error`} className="sk-small mt-1.5 text-sk-error">
          {err(k)}
        </p>
      )}
    </div>
  )

  return (
    <div ref={cardRef} className="scroll-mt-28 rounded-sk-button bg-sk-surface p-6 min-[810px]:p-10">
      <div className="mb-8 flex flex-col gap-3">
        <p className="sk-small text-sk-muted" aria-live="polite">
          Step {step + 1} of {STEPS.length}: {P.steps[step]}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-sk-ink" : "bg-sk-line")} />
          ))}
        </div>
      </div>

      <form noValidate onSubmit={(e) => (e.preventDefault(), go(1))} className="relative flex flex-col gap-8">
        {step === 0 && (
          <>
            <Choices
              id={id}
              name="industry"
              legend={Q.industry.label}
              options={Q.industry.options}
              value={v.industry}
              error={err("industry")}
              onChange={(x) => set("industry", x)}
            />
            <Choices
              id={id}
              name="team"
              legend={Q.team.label}
              options={Q.team.options}
              value={v.team}
              error={err("team")}
              onChange={(x) => set("team", x)}
            />
          </>
        )}
        {step === 1 && (
          <>
            <Choices
              id={id}
              name="drains"
              legend={Q.drains.label}
              options={Q.drains.options}
              value={v.drains}
              multi
              max={Q.drains.max}
              error={err("drains")}
              onChange={(x) => set("drains", x)}
            />
            <Choices
              id={id}
              name="hours"
              legend={Q.hours.label}
              options={Q.hours.options}
              value={v.hours}
              error={err("hours")}
              onChange={(x) => set("hours", x)}
            />
          </>
        )}
        {step === 2 && (
          <>
            <Choices
              id={id}
              name="email"
              legend={Q.email.label}
              options={Q.email.options}
              value={v.email}
              multi
              error={err("email")}
              onChange={(x) => set("email", x)}
            />
            <Choices
              id={id}
              name="accounts"
              legend={Q.accounts.label}
              options={Q.accounts.options}
              value={v.accounts}
              error={err("accounts")}
              onChange={(x) => set("accounts", x)}
            />
            <Choices
              id={id}
              name="jobs"
              legend={Q.jobs.label}
              options={Q.jobs.options}
              value={v.jobs}
              multi
              onChange={(x) => set("jobs", x)}
            />
            <Choices
              id={id}
              name="ads"
              legend={Q.ads.label}
              options={Q.ads.options}
              value={v.ads}
              error={err("ads")}
              onChange={(x) => set("ads", x)}
            />
          </>
        )}
        {step === 3 && (
          <>
            <Choices
              id={id}
              name="ai"
              legend={Q.ai.label}
              options={Q.ai.options}
              value={v.ai}
              error={err("ai")}
              onChange={(x) => set("ai", x)}
            />
            <Choices
              id={id}
              name="worries"
              legend={Q.worries.label}
              options={Q.worries.options}
              value={v.worries}
              multi
              onChange={(x) => set("worries", x)}
            />
          </>
        )}
        {step === 4 && (
          <>
            <div className="min-w-0">
              <label htmlFor={`${id}-wish`} className="sk-body-l mb-3 block font-medium">
                {Q.wish.label}
              </label>
              <textarea
                id={`${id}-wish`}
                value={v.wish}
                maxLength={1000}
                placeholder={Q.wish.placeholder}
                onChange={(e) => set("wish", e.target.value)}
                className={cn(inputCls, "min-h-[110px] resize-y rounded-sk-large")}
              />
            </div>
            <Choices
              id={id}
              name="timing"
              legend={Q.timing.label}
              options={Q.timing.options}
              value={v.timing}
              error={err("timing")}
              onChange={(x) => set("timing", x)}
            />
            <Choices
              id={id}
              name="budget"
              legend={Q.budget.label}
              hint={Q.budget.hint}
              options={Q.budget.options}
              value={v.budget}
              error={err("budget")}
              onChange={(x) => set("budget", x)}
            />
          </>
        )}
        {step === 5 && (
          <>
            <div className="grid gap-5 min-[810px]:grid-cols-2">
              {text("name", P.contact.name.label, {
                auto: "name",
                required: true,
              })}
              {text("contactEmail", P.contact.email.label, {
                type: "email",
                auto: "email",
                required: true,
              })}
              {text("business", P.contact.business.label, {
                auto: "organization",
              })}
              {text("website", P.contact.website.label, {
                placeholder: P.contact.website.placeholder,
                auto: "url",
              })}
              {text("phone", P.contact.phone.label, {
                type: "tel",
                placeholder: P.contact.phone.placeholder,
                auto: "tel",
              })}
            </div>
            <p className="sk-small max-w-[640px] text-sk-muted">{P.privacy}</p>
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Company
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            label={step === STEPS.length - 1 ? (sending ? P.sending : P.submit) : P.next}
            disabled={sending}
            className="disabled:opacity-60"
          />
          {step > 0 && (
            <Button
              type="button"
              variant="light"
              label={P.back}
              onClick={() => go(-1)}
              className="border border-sk-line"
            />
          )}
        </div>
      </form>
    </div>
  )
}
