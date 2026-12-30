"use client"

/**
 * Site chat: a floating "Ask about Scalr" button that opens a small panel. Talks to /api/chat,
 * which answers only from the site's own content. The conversation lives in sessionStorage so
 * it survives page changes within the visit, and nowhere else in the browser.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import { MessageCircle, Send, X } from "lucide-react"

import { useCookieNotice } from "@/components/cookies/use-cookie-notice"
import { v4Routes } from "@/content/v4/site"
import { findContact } from "@/lib/chat/contact"
import { metaLead, metaMatch } from "@/lib/meta/pixel"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { useSitePath } from "../use-site-path"

type Msg = { role: "user" | "assistant"; content: string }

const MAX_CHARS = 500
/** LIMITS.turnsPerChat in src/lib/chat/guard.ts. Past it, a message isn't passed on to Karan. */
const MAX_TURNS = 10
const STORE_KEY = "scalr-chat"
const STARTERS = [
  "What would a new website cost?",
  "Can you run my Google Ads?",
  "How does monthly support work?",
  "How do I get started?",
]
/** On /renders and the pages under it. */
const RENDER_STARTERS = [
  "What does a pack cost?",
  "What do I need to send?",
  "When do I pay?",
  "How accurate are the renders?",
]
const GREETING: Msg = {
  role: "assistant",
  content:
    "Kia ora! I'm Scalr's AI assistant. Ask me about websites, Google Ads, renders or how working with Karan works.",
}

function load(): { chatId: string; messages: Msg[] } {
  try {
    const raw = sessionStorage.getItem(STORE_KEY)
    if (raw) {
      const v = JSON.parse(raw) as { chatId?: string; messages?: Msg[] }
      if (v.chatId && Array.isArray(v.messages)) return { chatId: v.chatId, messages: v.messages }
    }
  } catch {}
  return { chatId: crypto.randomUUID(), messages: [] }
}

function save(chatId: string, messages: Msg[]) {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify({ chatId, messages }))
  } catch {}
}

/** Turns bare URLs in a reply into links. Everything else stays plain text. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+[^\s).,!?])/g)
  return (
    <>
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a
            key={i}
            href={p}
            className="break-words underline underline-offset-2"
            {...(!p.startsWith("https://www.scalr.co.nz") && { target: "_blank", rel: "noopener noreferrer" })}
          >
            {p.replace(/^https:\/\/www\.scalr\.co\.nz/, "scalr.co.nz")}
          </a>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  )
}

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [chatId, setChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const panelId = useId()
  const onRenders = useSitePath().startsWith(v4Routes.aiRenders)
  const starters = onRenders ? RENDER_STARTERS : STARTERS
  const cookieNotice = useCookieNotice()

  useEffect(() => {
    const s = load()
    setChatId(s.chatId)
    setMessages(s.messages)
  }, [])

  useEffect(() => {
    if (chatId) save(chatId, messages)
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [chatId, messages])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const send = useCallback(
    async (text: string) => {
      const content = text.trim().slice(0, MAX_CHARS)
      if (!content || busy || !chatId) return
      setError(null)
      setInput("")
      const history: Msg[] = [...messages, { role: "user", content }]
      setMessages([...history, { role: "assistant", content: "" }])
      setBusy(true)
      // The first message that leaves an email or phone number is the enquiry; later ones aren't new.
      const earlier = messages.filter((m) => m.role === "user")
      const isLead = Boolean(findContact(content)) && earlier.length < MAX_TURNS && !earlier.some((m) => findContact(m.content))
      const meta = isLead ? metaMatch() : undefined
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatId, messages: history, page: window.location.pathname, meta }),
        })
        if (!res.body) throw new Error("No response")
        if (!res.ok) {
          // Rate-limit, length and switched-off notices: show them, keep the visitor's text to resend.
          const notice = [429, 413, 503].includes(res.status) ? (await res.text()).slice(0, 300) : null
          setMessages(history.slice(0, -1))
          setInput(content)
          setError(notice || "Sorry, that didn't go through. Please try again, or use the contact page.")
          return
        }
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let reply = ""
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          reply += decoder.decode(value, { stream: true })
          setMessages([...history, { role: "assistant", content: reply }])
        }
        if (!reply.trim()) throw new Error("Empty reply")
        if (!messages.some((m) => m.role === "user")) track("chat_started", { page: window.location.pathname })
        if (isLead) track("generate_lead", { form: "chat" })
        metaLead("chat", meta)
      } catch {
        setMessages(history.slice(0, -1))
        setInput(content)
        setError("Sorry, that didn't go through. Please try again, or use the contact page.")
      } finally {
        setBusy(false)
      }
    },
    [busy, chatId, messages]
  )

  const shown = messages.length ? messages : [GREETING]

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          "fixed right-4 bottom-4 z-[60] flex items-center justify-center gap-2 rounded-sk-pill bg-sk-ink text-[15px] font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 max-sm:size-14 max-sm:rounded-full max-sm:ring-1 max-sm:ring-white/25 sm:right-6 sm:bottom-6 sm:px-5 sm:py-3.5",
          open && "max-sm:hidden",
          // On phones the cookie bar has the bottom of the screen until it's answered.
          cookieNotice !== "none" && !open && "max-[809px]:hidden"
        )}
      >
        {open ? <X className="size-4" aria-hidden /> : <MessageCircle className="size-6 sm:size-4" aria-hidden />}
        {/* Phones get the icon alone, so the button covers less of the page; screen readers still hear the label. */}
        <span className="max-sm:sr-only">{open ? "Close" : "Ask about Scalr"}</span>
      </button>

      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-label="Chat with Scalr's AI assistant"
          className="fixed inset-x-2 bottom-2 z-[60] flex max-h-[min(640px,calc(100dvh-1rem))] flex-col overflow-hidden rounded-sk-card border border-sk-line bg-sk-surface text-sk-ink shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-22 sm:w-[380px]"
        >
          <header className="flex items-start justify-between gap-3 border-b border-sk-line px-5 py-4">
            <div>
              <p className="text-[16px] font-semibold">Ask about Scalr</p>
              <p className="mt-1 text-[13px] text-sk-muted">AI assistant · Karan reads every chat</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 hover:bg-sk-bg"
              aria-label="Close chat"
            >
              <X className="size-4" aria-hidden />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
            {shown.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[88%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-[1.5] wrap-anywhere whitespace-pre-wrap",
                  m.role === "user" ? "ml-auto bg-sk-ink text-white" : "bg-sk-bg"
                )}
              >
                {m.content ? <Linkified text={m.content} /> : <span className="text-sk-muted">Thinking…</span>}
              </div>
            ))}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-sk-pill border border-sk-line px-3 py-1.5 text-left text-[13px] hover:bg-sk-bg"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {error && <p className="text-[13px] text-sk-error">{error}</p>}
          </div>

          <form
            className="border-t border-sk-line px-4 pt-3 pb-3"
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
          >
            <div className="flex items-end gap-2">
              <label htmlFor={`${panelId}-input`} className="sr-only">
                Your message
              </label>
              <textarea
                id={`${panelId}-input`}
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    send(input)
                  }
                }}
                rows={2}
                maxLength={MAX_CHARS}
                placeholder="Type your question…"
                className="min-h-11 flex-1 resize-none rounded-xl border border-sk-line bg-sk-surface px-3 py-2 text-[16px] outline-none sm:text-[14.5px] focus:border-sk-accent"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sk-ink text-white disabled:opacity-40"
                aria-label="Send"
              >
                <Send className="size-4" aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-[11.5px] leading-[1.45] text-sk-muted">
              AI can make mistakes. Chats, and any contact details you share, are saved so Karan can follow up.
              Please don&apos;t share sensitive information.{" "}
              <Link href="/privacy" className="underline underline-offset-2">
                Privacy
              </Link>
              {input.length > MAX_CHARS - 80 && <span className="float-right">{MAX_CHARS - input.length}</span>}
            </p>
          </form>
        </section>
      )}
    </>
  )
}
