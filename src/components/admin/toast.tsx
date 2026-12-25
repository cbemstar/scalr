"use client"

/**
 * The admin's messages: what an action did, or why it didn't. Good news leaves by itself; anything
 * that needs a look stays until it's closed.
 */
import { X } from "lucide-react"
import { usePathname } from "next/navigation"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"

import type { ReplyTone } from "@/lib/v4/admin-reply"

type Toast = { id: number; message: string; tone: ReplyTone; action?: { href: string; label: string } }
type Show = (toast: Omit<Toast, "id">) => void

const ToastContext = createContext<Show>(() => {})
export const useToast = () => useContext(ToastContext)

const GOOD_MS = 6000

function ToastCard({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (toast.tone !== "good" || held) return
    const t = window.setTimeout(onClose, GOOD_MS)
    return () => window.clearTimeout(t)
  }, [toast.tone, held, onClose])
  return (
    <div
      className="ad-toast"
      data-tone={toast.tone}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div>
        <p>{toast.message}</p>
        {toast.action ? (
          <a href={toast.action.href} className="mt-1 inline-block underline underline-offset-4">
            {toast.action.label}
          </a>
        ) : null}
      </div>
      <button type="button" onClick={onClose} aria-label="Close message">
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const next = useRef(1)
  const pathname = usePathname()

  const show = useCallback<Show>((toast) => {
    const id = next.current++
    setToasts((all) => [...all.slice(-2), { ...toast, id }])
  }, [])

  // A form sent before the page's script loaded comes back with its message in ?done=.
  useEffect(() => {
    const url = new URL(window.location.href)
    const done = url.searchParams.get("done")
    if (!done) return
    url.searchParams.delete("done")
    window.history.replaceState(null, "", url)
    const t = window.setTimeout(() => show({ message: done, tone: "warn" }))
    return () => window.clearTimeout(t)
  }, [pathname, show])

  const close = useMemo(() => {
    const made = new Map<number, () => void>()
    return (id: number) => {
      if (!made.has(id)) made.set(id, () => setToasts((all) => all.filter((t) => t.id !== id)))
      return made.get(id)!
    }
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="ad-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onClose={close(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
