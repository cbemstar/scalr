"use client"

/**
 * Contact form (STORCK “Ready to Create?” card): labelled fields on #F5F5F5, ink submit.
 * Client-side validation (noValidate): errors show under each field on submit, are linked with
 * aria-describedby/aria-invalid, re-check as you type, and focus moves to the first bad field.
 *
 * A valid submit POSTs to /api/contact (Resend). If sending isn't configured or fails, it falls
 * back to the "Almost there" state with a pre-filled email, so no enquiry is lost.
 * A hidden "website" honeypot field catches simple bots.
 */
import { useId, useRef, useState } from "react"

import { contactBlock, v4Contact } from "@/content/v4/site"
import { metaLead, metaMatch } from "@/lib/meta/pixel"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Button } from "./button"
import { topicForPath } from "@/lib/v4/contact-topic"
import { useSitePath } from "./use-site-path"

type Values = { name: string; email: string; phone: string; business: string; topic: string; message: string }
type FieldName = keyof Values
type Errors = Partial<Record<FieldName, string>>

const EMPTY: Values = { name: "", email: "", phone: "", business: "", topic: "", message: "" }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ORDER: FieldName[] = ["name", "email", "phone", "business", "topic", "message"]
const f = contactBlock.form.fields

function validate(v: Values): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = f.name.required
  if (!v.email.trim()) e.email = f.email.required
  else if (!EMAIL_RE.test(v.email.trim())) e.email = f.email.invalid
  if (!v.topic) e.topic = f.topic.required
  if (!v.message.trim()) e.message = f.message.required
  return e
}

const fieldCls =
  "w-full min-w-0 rounded-sk-pill bg-sk-bg px-4 py-3.5 text-[16px] leading-[1.4] text-sk-ink outline-none transition-shadow placeholder:text-sk-muted focus-visible:shadow-[inset_0_0_0_2px_var(--sk-accent)] focus-visible:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--sk-error)]"

export function ContactForm({
  className,
  title,
  headingLevel = 3,
}: {
  className?: string
  /** Overrides the card title (the /v4/contact page uses its own). */
  title?: string
  /** h2 when the form is a page's main section (/v4/contact), h3 inside the contact block. */
  headingLevel?: 2 | 3
}) {
  const H = `h${headingLevel}` as "h2" | "h3"
  const id = useId()
  const [entered, setValues] = useState<Values>(EMPTY)
  const suggestedTopic = topicForPath(useSitePath())
  const values: Values = { ...entered, topic: entered.topic || suggestedTopic }
  const [errors, setErrors] = useState<Errors>({})
  const [attempted, setAttempted] = useState(false)
  const [done, setDone] = useState<false | "sent" | "fallback">(false)
  const [sending, setSending] = useState(false)
  const [honeypot, setHoneypot] = useState("")
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const fid = (n: FieldName) => `${id}-${n}`
  const form = contactBlock.form

  const update = (name: FieldName, value: string) => {
    const next = { ...entered, [name]: value }
    setValues(next)
    if (attempted) setErrors(validate({ ...next, topic: next.topic || suggestedTopic }))
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAttempted(true)
    const errs = validate(values)
    setErrors(errs)
    const first = ORDER.find((n) => errs[n])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(fid(first))}`)?.focus()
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
        body: JSON.stringify({ ...values, website: honeypot, meta }),
      })
      if (res.ok) {
        result = "sent"
        if (!honeypot) {
          track("generate_lead", { form: "contact", topic: values.topic || undefined })
          metaLead("contact", meta)
        }
      }
    } catch {
      // network error → email fallback
    }
    setSending(false)
    setDone(result)
    requestAnimationFrame(() => successRef.current?.focus())
  }

  const mailto = () => {
    const subject = `Enquiry: ${values.topic || "General"}${values.business ? ` — ${values.business}` : ""}`
    const body = `${values.message}\n\n${values.name}${values.business ? `, ${values.business}` : ""}\n${values.email}${values.phone ? `\n${values.phone}` : ""}`
    return `${v4Contact.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const error = (n: FieldName) =>
    errors[n] ? (
      <p id={`${fid(n)}-error`} className="sk-small mt-1.5 text-sk-error">
        {errors[n]}
      </p>
    ) : null

  const a11y = (n: FieldName) => ({
    id: fid(n),
    name: n,
    "aria-invalid": errors[n] ? true : undefined,
    "aria-describedby": errors[n] ? `${fid(n)}-error` : undefined,
  })

  const label = (n: FieldName, text: string, required: boolean) => (
    <label htmlFor={fid(n)} className="sk-body mb-2 block">
      {text}
      {required ? (
        <>
          <span aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </>
      ) : null}
    </label>
  )

  return (
    <div className={cn("rounded-sk-button bg-sk-surface p-6 text-sk-ink min-[810px]:p-10", className)}>
      {done ? (
        <div className="flex flex-col gap-5" role="status">
          <H ref={successRef} tabIndex={-1} className="sk-h3 outline-none">
            {done === "sent" ? form.sent.title : form.success.title}
          </H>
          <p className="sk-body-l text-sk-muted">{done === "sent" ? form.sent.body : form.success.body}</p>
          <div className="flex flex-wrap gap-3">
            {done === "fallback" ? <Button href={mailto()} label={form.success.emailLabel} variant="dark" /> : null}
            <Button
              label={form.success.reset}
              variant="light"
              className="border border-sk-line"
              onClick={() => {
                setValues(EMPTY)
                setErrors({})
                setAttempted(false)
                setDone(false)
              }}
            />
          </div>
          <p className="sk-body">
            <a href={v4Contact.mailto} className="underline underline-offset-4 hover:text-sk-muted">
              {v4Contact.email}
            </a>{" "}
            ·{" "}
            <a href={v4Contact.tel} className="underline underline-offset-4 hover:text-sk-muted">
              {v4Contact.phone}
            </a>
          </p>
        </div>
      ) : (
        <form ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby={`${id}-title`} className="relative flex flex-col gap-5">
          <H id={`${id}-title`} className="sk-h3 mb-1">
            {title ?? form.title}
          </H>
          {attempted && Object.keys(errors).length > 0 ? (
            <p role="alert" className="sk-small text-sk-error">
              {form.errorSummary}
            </p>
          ) : null}
          <div className="grid gap-5 min-[810px]:grid-cols-2">
            <div>
              {label("name", f.name.label, true)}
              <input
                {...a11y("name")}
                type="text"
                autoComplete="name"
                placeholder={f.name.placeholder}
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                className={fieldCls}
              />
              {error("name")}
            </div>
            <div>
              {label("email", f.email.label, true)}
              <input
                {...a11y("email")}
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder={f.email.placeholder}
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                className={fieldCls}
              />
              {error("email")}
            </div>
          </div>
          <div className="grid gap-5 min-[810px]:grid-cols-2">
            <div>
              {label("phone", f.phone.label, false)}
              <input
                {...a11y("phone")}
                type="tel"
                autoComplete="tel"
                maxLength={40}
                placeholder={f.phone.placeholder}
                value={values.phone}
                onChange={(e) => update("phone", e.target.value)}
                className={fieldCls}
              />
            </div>
            <div>
              {label("business", f.business.label, false)}
              <input
                {...a11y("business")}
                type="text"
                autoComplete="organization"
                placeholder={f.business.placeholder}
                value={values.business}
                onChange={(e) => update("business", e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <div>
            {label("topic", f.topic.label, true)}
            <select
              {...a11y("topic")}
              value={values.topic}
              onChange={(e) => update("topic", e.target.value)}
              className={cn(fieldCls, "appearance-none bg-[length:12px] bg-[position:right_16px_center] bg-no-repeat pr-10", !values.topic && "text-sk-muted")}
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='%23111212' stroke-width='1.6'/></svg>\")",
              }}
            >
              <option value="" disabled>
                {f.topic.placeholder}
              </option>
              {f.topic.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            {error("topic")}
          </div>
          <div>
            {label("message", f.message.label, true)}
            <textarea
              {...a11y("message")}
              rows={4}
              placeholder={f.message.placeholder}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              className={cn(fieldCls, "min-h-[120px] resize-y")}
            />
            {error("message")}
          </div>
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={`${id}-website`}>Website</label>
            <input
              id={`${id}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            label={sending ? form.sending : form.submit}
            variant="dark"
            block
            disabled={sending}
            aria-busy={sending || undefined}
            className="justify-center disabled:opacity-60"
          />
        </form>
      )}
    </div>
  )
}
