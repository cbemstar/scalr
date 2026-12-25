"use client"

/** Pick the drafts the client sees, set the price and message, and publish. */
import { Maximize2 } from "lucide-react"
import { useState } from "react"

import { ActionForm, Submit } from "./action-form"
import { Field } from "./ui"

export type PickDraft = { index: number; label: string; size: string; needs4k: boolean; picked: boolean }

export function PublishPreviews({
  jobId,
  drafts,
  first,
  price,
  priceLocked,
  depositNote,
  paymentUrl,
  stripeReady,
  message,
  hasPreviews,
}: {
  jobId: string
  drafts: PickDraft[]
  /** The client's first name. */
  first: string
  price: string
  /** Paid jobs keep the price they were paid at. */
  priceLocked: boolean
  depositNote: string
  paymentUrl: string
  stripeReady: boolean
  message: string
  hasPreviews: boolean
}) {
  const [picked, setPicked] = useState(() => new Set(drafts.filter((d) => d.picked).map((d) => d.index)))
  const [notify, setNotify] = useState(true)
  const n = picked.size
  const src = (i: number) => `/api/renders/file?job=${jobId}&d=${i}`
  const toggle = (i: number, on: boolean) =>
    setPicked((now) => {
      const next = new Set(now)
      if (on) next.add(i)
      else next.delete(i)
      return next
    })

  return (
    <ActionForm endpoint={`/api/renders/admin?job=${jobId}`} action="publish" className="ad-form">
      <fieldset>
        <legend className="sr-only">Drafts to show the client</legend>
        <ul className="ad-picker">
          {drafts.map((d) => (
            <li key={d.index} className="ad-pick">
              <label>
                {/* eslint-disable-next-line @next/next/no-img-element -- private, admin-only image */}
                <img src={`${src(d.index)}&w=800`} alt="" loading="lazy" />
                <span className="ad-pick-name">
                  <input
                    type="checkbox"
                    name="pick"
                    value={d.index}
                    checked={picked.has(d.index)}
                    onChange={(e) => toggle(d.index, e.target.checked)}
                  />
                  <span className="min-w-0">
                    {d.index + 1}. {d.label}
                  </span>
                </span>
              </label>
              <div className="ad-pick-foot">
                <span>{d.size ? `${d.size}${d.needs4k ? ", 4K made after payment" : ", 4K"}` : "Size not measured"}</span>
                <a href={src(d.index)} target="_blank" rel="noopener" className="ad-link inline-flex min-h-8 items-center gap-1.5">
                  <Maximize2 aria-hidden="true" className="size-3.5" />
                  Full size
                  <span className="sr-only"> of draft {d.index + 1} (opens in a new tab)</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="ad-fields ad-fields--2">
        <Field id="amount" label="Total price, NZD (no GST)" hint={priceLocked ? "Paid, so the price can't change now." : depositNote || undefined}>
          <input
            // Follows the price when it's changed on the Money tab.
            key={price}
            id="amount"
            name="amount"
            className="ad-input"
            inputMode="decimal"
            defaultValue={price}
            placeholder="1190"
            readOnly={priceLocked}
            aria-describedby={priceLocked || depositNote ? "amount-hint" : undefined}
          />
        </Field>
        {stripeReady ? (
          <input type="hidden" name="paymentUrl" value={paymentUrl} />
        ) : (
          <Field id="paymentUrl" label="Fallback payment link" hint="Used because Stripe isn't set up here.">
            <input
              id="paymentUrl"
              name="paymentUrl"
              type="url"
              className="ad-input"
              defaultValue={paymentUrl}
              placeholder="https://buy.stripe.com/..."
              aria-describedby="paymentUrl-hint"
            />
          </Field>
        )}
      </div>
      <Field id="message" label={`Message to ${first}, shown above the previews`}>
        <textarea id="message" name="message" className="ad-input" maxLength={2000} defaultValue={message} />
      </Field>
      <label className="ad-check">
        <input type="checkbox" name="notify" value="1" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        <span>Email {first} their preview link</span>
      </label>
      <Submit
        busyText="Publishing"
        className="w-fit"
        disabled={!n && !hasPreviews}
        confirm={
          n || !hasPreviews
            ? undefined
            : { title: "Take the previews down?", body: `No images are ticked, so ${first}'s review page would be empty. No email is sent.`, yes: "Take them down" }
        }
      >
        {n
          ? `Publish ${n} preview${n === 1 ? "" : "s"}${notify ? ` and email ${first}` : ""}`
          : hasPreviews
            ? "Take the previews down"
            : "Tick the images to publish"}
      </Submit>
    </ActionForm>
  )
}
