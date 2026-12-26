"use client"

/**
 * Enquiry form for small-home builders. It posts to /api/contact like the site's main form, so it
 * emails Karan and is saved the same way. If sending fails, the visitor gets a filled-in email instead.
 */
import { useId, useRef, useState } from "react"

import { homeConfigurator } from "@/content/v4/home-configurator"
import { v4Contact } from "@/content/v4/site"
import { metaLead, metaMatch } from "@/lib/meta/pixel"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Button } from "../../button"
import { SectionIntro } from "../../section-intro"

const c = homeConfigurator.form
const f = c.fields
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FieldName = keyof typeof f
type Values = Record<FieldName, string>

const EMPTY: Values = { name: "", business: "", email: "", country: "", builds: f.builds.options[0], designs: f.designs.options[0], message: "" }
const TEXT = [
  { name: "name", type: "text", autoComplete: "name", max: 200 },
  { name: "business", type: "text", autoComplete: "organization", max: 200 },
  { name: "email", type: "email", autoComplete: "email", max: 320 },
  { name: "country", type: "text", autoComplete: "country-name", max: 100 },
] as const
const PICK = ["builds", "designs"] as const

const fieldCls =
  "w-full min-w-0 rounded-sk-pill bg-sk-bg px-4 py-3.5 text-[16px] leading-[1.4] text-sk-ink outline-none transition-shadow placeholder:text-sk-muted focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--sk-error)]"

function check(v: Values): Partial<Values> {
  const e: Partial<Values> = {}
  for (const { name } of TEXT) if (!v[name].trim()) e[name] = f[name].required
  if (!e.email && !EMAIL_RE.test(v.email.trim())) e.email = f.email.invalid
  return e
}

/** The extra answers go in the message, one to a line, so the email reads like a filled-in form. */
const messageFrom = (v: Values) =>
  [`${f.country.label}: ${v.country.trim()}`, `${f.builds.label}: ${v.builds}`, `${f.designs.label}: ${v.designs}`, v.message.trim() && `\n${v.message.trim()}`].filter(Boolean).join("\n")

export function ConfiguratorEnquiry() {
  const id = useId()
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Values>>({})
  const [attempted, setAttempted] = useState(false)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<false | "sent" | "fallback">(false)
  const [honeypot, setHoneypot] = useState("")
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const fid = (n: FieldName) => `${id}-${n}`

  const update = (name: FieldName, value: string) => {
    const next = { ...values, [name]: value }
    setValues(next)
    if (attempted) setErrors(check(next))
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAttempted(true)
    const errs = check(values)
    setErrors(errs)
    const first = TEXT.find((t) => errs[t.name])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(fid(first.name))}`)?.focus()
      return
    }
    if (sending) return
    setSending(true)
    let result: "sent" | "fallback" = "fallback"
    const meta = metaMatch()
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name, email: values.email, business: values.business, topic: c.topic, message: messageFrom(values), website: honeypot, meta }),
      })
      if (res.ok) {
        result = "sent"
        track("generate_lead", { form: "contact", topic: c.topic })
        if (!honeypot) metaLead("contact", meta)
      }
    } catch {
      // network error: the filled-in email below takes over
    }
    setSending(false)
    setDone(result)
    requestAnimationFrame(() => doneRef.current?.focus())
  }

  const mailto = `${v4Contact.mailto}?subject=${encodeURIComponent(`Enquiry: ${c.topic} (${values.business})`)}&body=${encodeURIComponent(`${messageFrom(values)}\n\n${values.name}, ${values.business}\n${values.email}`)}`

  return (
    <section id="contact" aria-labelledby="enquiry-title" className="sk-container sk-section scroll-mt-24">
      <SectionIntro label={c.label} title={c.title} lead={c.lead} titleId="enquiry-title">
        <div className="mt-4 rounded-sk-large bg-sk-surface p-6 min-[810px]:p-10">
          {done ? (
            <div className="flex flex-col gap-5" role="status">
              <h3 ref={doneRef} tabIndex={-1} className="sk-h3 outline-none">
                {done === "sent" ? c.sent.title : c.fallback.title}
              </h3>
              <p className="sk-body-l text-sk-muted">{done === "sent" ? c.sent.body : c.fallback.body}</p>
              {done === "fallback" ? <Button href={mailto} label={c.fallback.emailLabel} /> : null}
              <p className="sk-body">
                <a href={v4Contact.mailto} className="underline underline-offset-4 hover:text-sk-muted">
                  {v4Contact.email}
                </a>
              </p>
            </div>
          ) : (
            <form ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby="enquiry-title" className="relative grid gap-5 min-[810px]:grid-cols-2">
              {attempted && Object.keys(errors).length > 0 ? (
                <p role="alert" className="sk-small text-sk-error min-[810px]:col-span-2">
                  {c.errorSummary}
                </p>
              ) : null}
              {TEXT.map(({ name, type, autoComplete, max }) => (
                <div key={name}>
                  <label htmlFor={fid(name)} className="sk-body mb-2 block">
                    {f[name].label}
                    <span aria-hidden="true">*</span>
                    <span className="sr-only"> (required)</span>
                  </label>
                  <input
                    id={fid(name)}
                    name={name}
                    type={type}
                    autoComplete={autoComplete}
                    maxLength={max}
                    value={values[name]}
                    onChange={(e) => update(name, e.target.value)}
                    aria-invalid={errors[name] ? true : undefined}
                    aria-describedby={errors[name] ? `${fid(name)}-error` : undefined}
                    className={fieldCls}
                  />
                  {errors[name] ? (
                    <p id={`${fid(name)}-error`} className="sk-small mt-1.5 text-sk-error">
                      {errors[name]}
                    </p>
                  ) : null}
                </div>
              ))}
              {PICK.map((name) => (
                <div key={name}>
                  <label htmlFor={fid(name)} className="sk-body mb-2 block">
                    {f[name].label}
                  </label>
                  <select id={fid(name)} name={name} value={values[name]} onChange={(e) => update(name, e.target.value)} className={cn(fieldCls, "cursor-pointer")}>
                    {f[name].options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
              ))}
              <div className="min-[810px]:col-span-2">
                <label htmlFor={fid("message")} className="sk-body mb-2 block">
                  {f.message.label}
                </label>
                <textarea
                  id={fid("message")}
                  name="message"
                  rows={4}
                  maxLength={7000}
                  placeholder={f.message.placeholder}
                  value={values.message}
                  onChange={(e) => update("message", e.target.value)}
                  className={cn(fieldCls, "min-h-[120px] resize-y")}
                />
              </div>
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor={`${id}-website`}>Website</label>
                <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </div>
              <Button
                type="submit"
                label={sending ? c.sending : c.submit}
                disabled={sending}
                aria-busy={sending || undefined}
                className="w-full disabled:opacity-60 min-[480px]:w-fit min-[810px]:col-span-2"
              />
            </form>
          )}
        </div>
      </SectionIntro>
    </section>
  )
}
