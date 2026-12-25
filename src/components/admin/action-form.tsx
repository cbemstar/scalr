"use client"

/**
 * Every form in the admin. Sends itself to one of the admin's form handlers, shows what happened as
 * a message, and refreshes the page's data in place, so nothing jumps and nothing typed is lost
 * when something goes wrong.
 *
 * A Submit with `confirm` asks first, in a dialog that starts on Cancel. Until the page's script
 * has loaded those buttons are off, so the question can't be skipped.
 */
import { AlertDialog } from "@base-ui/react/alert-dialog"
import { useRouter } from "next/navigation"
import { createContext, useCallback, useContext, useRef, useState, useTransition } from "react"

import type { AdminReply } from "@/lib/v4/admin-reply"
import { cn } from "@/lib/utils"

import { adminRoot, useReady } from "./overlay"
import { useToast } from "./toast"

export type Confirm = { title: string; body?: string; yes: string }

type FormState = { busy: string | null; ask: (id: string, c: Confirm | undefined) => void }
const FormContext = createContext<FormState>({ busy: null, ask: () => {} })

/** Sends one admin form and always comes back with something to say. */
export async function sendAdminForm(endpoint: string, data: FormData): Promise<AdminReply & { signedOut?: boolean }> {
  let res: Response
  try {
    res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
  } catch {
    return { message: "The connection dropped before an answer came back. Reload the page to see whether it went through.", tone: "bad" }
  }
  const reply = (await res.json().catch(() => null)) as AdminReply | null
  if (!reply?.message) return { message: "The server stopped before it finished. Reload the page to see what was saved.", tone: "bad" }
  return { ...reply, signedOut: res.status === 401 }
}

export function ActionForm({
  endpoint,
  action,
  hidden,
  reset,
  className,
  children,
  onDone,
}: {
  endpoint: string
  /** The handler's action name. */
  action: string
  hidden?: Record<string, string>
  /** Empty the form once it has worked (logging the next change, writing the next reply). */
  reset?: boolean
  className?: string
  children: React.ReactNode
  onDone?: (reply: AdminReply) => void
}) {
  const form = useRef<HTMLFormElement>(null)
  const asks = useRef(new Map<string, Confirm>())
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [asking, setAsking] = useState<{ confirm: Confirm; data: FormData; id: string } | null>(null)
  const [refreshing, startRefresh] = useTransition()
  const router = useRouter()
  const toast = useToast()

  async function send(data: FormData, id: string) {
    setBusy(id)
    setError("")
    const reply = await sendAdminForm(endpoint, data)
    setBusy(null)
    if (reply.signedOut) {
      const to = encodeURIComponent(window.location.pathname)
      toast({ message: reply.message, tone: "bad", action: { href: `/admin/sign-in?to=${to}`, label: "Sign in again" } })
      return
    }
    if (reply.tone === "bad") {
      setError(reply.message)
      return
    }
    toast({ message: reply.message, tone: reply.tone })
    if (reset) form.current?.reset()
    onDone?.(reply)
    if (reply.go) {
      if (reply.go.startsWith("/admin/")) router.push(reply.go)
      else window.location.assign(reply.go)
      return
    }
    startRefresh(() => router.refresh())
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const data = new FormData(e.currentTarget)
    if (button?.name) data.append(button.name, button.value)
    const id = button?.dataset.submit ?? "form"
    const confirm = asks.current.get(id)
    if (confirm) setAsking({ confirm, data, id })
    else void send(data, id)
  }

  const ask = useCallback<FormState["ask"]>((id, c) => {
    if (c) asks.current.set(id, c)
    else asks.current.delete(id)
  }, [])

  return (
    <FormContext.Provider value={{ busy, ask }}>
      <form ref={form} method="post" action={endpoint} onSubmit={onSubmit} className={className} aria-busy={Boolean(busy) || refreshing}>
        <input type="hidden" name="action" value={action} />
        {Object.entries(hidden ?? {}).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        {children}
        {error ? (
          <p role="alert" className="ad-formerror">
            {error}
          </p>
        ) : null}
      </form>
      <AlertDialog.Root open={Boolean(asking)} onOpenChange={(open) => (open ? null : setAsking(null))}>
        <AlertDialog.Portal container={adminRoot}>
          <AlertDialog.Backdrop className="ad-backdrop" />
          <AlertDialog.Popup className="ad-dialog">
            <AlertDialog.Title className="ad-h2">{asking?.confirm.title}</AlertDialog.Title>
            {asking?.confirm.body ? <AlertDialog.Description className="ad-muted">{asking.confirm.body}</AlertDialog.Description> : null}
            <div className="ad-actions mt-3 justify-end">
              <AlertDialog.Close className="ad-btn ad-btn--line">Cancel</AlertDialog.Close>
              <button
                type="button"
                className="ad-btn ad-btn--ink"
                onClick={() => {
                  if (!asking) return
                  setAsking(null)
                  void send(asking.data, asking.id)
                }}
              >
                {asking?.confirm.yes}
              </button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </FormContext.Provider>
  )
}

export function Submit({
  children,
  busyText = "Saving",
  look = "ink",
  confirm,
  disabled,
  className,
  name,
  value,
  label,
}: {
  children: React.ReactNode
  busyText?: string
  look?: "ink" | "line" | "quiet"
  confirm?: Confirm
  disabled?: boolean
  className?: string
  name?: string
  value?: string
  /** Accessible name when the visible words need more context ("Remove" in a table row). */
  label?: string
}) {
  const { busy, ask } = useContext(FormContext)
  const ready = useReady()
  const id = `${name ?? "submit"}:${value ?? ""}`
  const mine = busy === id
  return (
    <button
      type="submit"
      name={name}
      value={value}
      data-submit={id}
      data-busy={mine}
      aria-label={mine ? undefined : label}
      disabled={disabled || (Boolean(confirm) && !ready)}
      aria-disabled={Boolean(busy)}
      onClick={() => ask(id, confirm)}
      className={cn("ad-btn", `ad-btn--${look}`, className)}
    >
      {mine ? (
        <>
          <span className="ad-spin" aria-hidden="true" />
          {busyText}
        </>
      ) : (
        children
      )}
    </button>
  )
}
