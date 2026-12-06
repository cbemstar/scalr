"use client"

/**
 * Contact form card (white, r20, padding 20; phone r16/16): labelled fields on #F6F6F8 (r10,
 * padding 16, 18px text), full-width ink submit (48px, r10).
 *
 * Validation is our own (noValidate): errors appear under each field on submit, are linked with
 * aria-describedby/aria-invalid, re-check as you type, and focus jumps to the first bad field.
 *
 * TODO: post to a real endpoint (server action → email/CRM). Until then a valid submit opens a
 * pre-filled email to Karan (mailto) and shows a confirmation — nothing is sent from the page.
 */
import { useId, useRef, useState } from "react"

import { contactDetails, contactForm } from "@/content/v3/contact"
import { cn } from "@/lib/utils"

import { Button } from "../button"

type Values = { name: string; email: string; business: string; topic: string; message: string }
type FieldName = keyof Values
type Errors = Partial<Record<FieldName, string>>

const EMPTY: Values = { name: "", email: "", business: "", topic: "", message: "" }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ORDER: FieldName[] = ["name", "email", "business", "topic", "message"]

function validate(v: Values): Errors {
  const f = contactForm.fields
  const errors: Errors = {}
  if (!v.name.trim()) errors.name = f.name.required
  if (!v.email.trim()) errors.email = f.email.required
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = f.email.invalid
  if (!v.topic) errors.topic = f.topic.required
  if (!v.message.trim()) errors.message = f.message.required
  return errors
}

const fieldClasses =
  "w-full min-w-0 rounded-lx-field bg-lx-bg p-4 text-[18px] leading-[1.2] text-lx-text outline-none transition-shadow duration-200 placeholder:text-lx-muted shadow-[inset_0_0_0_0_var(--lx-line)] focus-visible:shadow-[inset_0_0_0_2px_var(--lx-accent)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#b42318]"

export function ContactForm() {
  const id = useId()
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [attempted, setAttempted] = useState(false)
  const [done, setDone] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const f = contactForm.fields
  const fid = (name: FieldName) => `${id}-${name}`

  const update = (name: FieldName, value: string) => {
    const next = { ...values, [name]: value }
    setValues(next)
    if (attempted) setErrors(validate(next))
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAttempted(true)
    const found = validate(values)
    setErrors(found)
    const first = ORDER.find((n) => found[n])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(fid(first))}`)?.focus()
      return
    }
    const topic = contactForm.topics.find((t) => t.value === values.topic)?.label ?? values.topic
    const body = [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      values.business.trim() ? `Business: ${values.business.trim()}` : null,
      `Help with: ${topic}`,
      "",
      values.message.trim(),
    ]
      .filter((l) => l !== null)
      .join("\n")
    const subject = `${contactForm.mailSubject}: ${topic}`
    window.location.href = `${contactDetails.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setDone(true)
    requestAnimationFrame(() => successRef.current?.focus())
  }

  const reset = () => {
    setValues(EMPTY)
    setErrors({})
    setAttempted(false)
    setDone(false)
  }

  const cardClasses = "flex flex-col gap-5 rounded-lx-panel bg-lx-surface p-4 min-[1200px]:rounded-lx-form min-[1200px]:p-5"

  if (done) {
    return (
      <div className={cn(cardClasses, "min-h-[400px] justify-center")} role="status">
        <h2 ref={successRef} tabIndex={-1} className="lx-title-l text-lx-text outline-none">
          {contactForm.success.title}
        </h2>
        <p className="lx-body text-lx-muted">{contactForm.success.body}</p>
        <ul className="lx-body flex flex-col gap-1">
          <li>
            <a href={contactDetails.mailto} className="font-medium text-lx-text underline underline-offset-4">
              {contactDetails.email}
            </a>
          </li>
          <li>
            <a
              href={`tel:${contactDetails.phone.replace(/\s+/g, "")}`}
              className="font-medium text-lx-text underline underline-offset-4"
            >
              {contactDetails.phone}
            </a>
          </li>
        </ul>
        <div>
          <Button label={contactForm.success.reset} variant="secondary" onClick={reset} className="bg-lx-bg" />
        </div>
      </div>
    )
  }

  const errorCount = Object.keys(errors).length

  const describe = (name: FieldName) => (errors[name] ? `${fid(name)}-error` : undefined)
  const errorText = (name: FieldName) =>
    errors[name] ? (
      <p id={`${fid(name)}-error`} className="lx-small font-medium text-[#b42318]">
        {errors[name]}
      </p>
    ) : null
  const label = (name: FieldName, text: string, optional = false) => (
    <label htmlFor={fid(name)} className="lx-title-m text-lx-text">
      {text}
      {optional ? <span className="sr-only"> (optional)</span> : null}
    </label>
  )

  return (
    <form ref={formRef} noValidate aria-label={contactForm.label} onSubmit={onSubmit} className={cardClasses}>
      <p role="alert" className="lx-small font-medium text-[#b42318] empty:hidden">
        {attempted && errorCount > 0 ? contactForm.errorSummary : ""}
      </p>

      <div className="grid gap-5 min-[810px]:grid-cols-2">
        <div className="flex flex-col gap-3">
          {label("name", f.name.label)}
          <input
            id={fid("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describe("name")}
            placeholder={f.name.placeholder}
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            className={fieldClasses}
          />
          {errorText("name")}
        </div>
        <div className="flex flex-col gap-3">
          {label("email", f.email.label)}
          <input
            id={fid("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-required="true"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describe("email")}
            placeholder={f.email.placeholder}
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            className={fieldClasses}
          />
          {errorText("email")}
        </div>
        <div className="flex flex-col gap-3">
          {label("business", f.business.label, true)}
          <input
            id={fid("business")}
            name="business"
            type="text"
            autoComplete="organization"
            placeholder={f.business.placeholder}
            value={values.business}
            onChange={(e) => update("business", e.target.value)}
            className={fieldClasses}
          />
        </div>
        <div className="flex flex-col gap-3">
          {label("topic", f.topic.label)}
          <div className="relative">
            <select
              id={fid("topic")}
              name="topic"
              required
              aria-required="true"
              aria-invalid={errors.topic ? true : undefined}
              aria-describedby={describe("topic")}
              value={values.topic}
              onChange={(e) => update("topic", e.target.value)}
              className={cn(fieldClasses, "appearance-none pr-11", !values.topic && "text-lx-muted")}
            >
              <option value="" disabled>
                {f.topic.placeholder}
              </option>
              {contactForm.topics.map((t) => (
                <option key={t.value} value={t.value} className="text-lx-text">
                  {t.label}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 256 256"
              width="20"
              height="20"
              fill="currentColor"
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-lx-muted"
            >
              <path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
            </svg>
          </div>
          {errorText("topic")}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {label("message", f.message.label)}
        <textarea
          id={fid("message")}
          name="message"
          required
          aria-required="true"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message")}
          placeholder={f.message.placeholder}
          rows={5}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          className={cn(fieldClasses, "h-[150px] resize-y")}
        />
        {errorText("message")}
      </div>

      <Button label={contactForm.submit} type="submit" variant="ink" />
    </form>
  )
}
