"use client"

/** Search every job and client by name, business, email or job number. The list loads when it opens. */
import { Dialog } from "@base-ui/react/dialog"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import type { FindItem } from "@/app/api/admin/find/route"

import { adminRoot } from "./overlay"

const PAGES: FindItem[] = [
  { href: "/admin", title: "Today", detail: "What needs you", kind: "Page", words: "home start next" },
  { href: "/admin/renders", title: "Renders", detail: "All render jobs", kind: "Page", words: "orders jobs" },
  { href: "/admin/clients", title: "Clients", detail: "Google Ads clients", kind: "Page", words: "ads dashboards" },
  { href: "/admin/clients?add=1", title: "Add or import a client", detail: "New Google Ads client", kind: "Action", words: "new create json" },
  { href: "/admin/storage", title: "Storage and Google Drive", detail: "Space used, Drive, payment test", kind: "Page", words: "vercel tidy stripe" },
]

export function Finder({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter()
  const [records, setRecords] = useState<FindItem[] | null>(null)
  const [problem, setProblem] = useState(false)
  const [query, setQuery] = useState("")
  const [at, setAt] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onOpenChange])

  useEffect(() => {
    if (!open) return
    const stop = new AbortController()
    fetch("/api/admin/find", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((items: FindItem[]) => {
        setRecords(items)
        setProblem(false)
      })
      .catch(() => {
        if (!stop.signal.aborted) setProblem(true)
      })
    return () => stop.abort()
  }, [open])

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const all = [...(records ?? []), ...PAGES]
    if (!words.length) return [...PAGES, ...(records ?? []).slice(0, 5)]
    return all.filter((i) => words.every((w) => `${i.title} ${i.detail} ${i.words} ${i.kind}`.toLowerCase().includes(w))).slice(0, 30)
  }, [query, records])
  const active = Math.min(at, Math.max(results.length - 1, 0))

  const go = (item: FindItem | undefined) => {
    if (!item) return
    onOpenChange(false)
    setQuery("")
    setAt(0)
    router.push(item.href)
  }

  const move = (by: number) => {
    if (!results.length) return
    const to = (active + by + results.length) % results.length
    setAt(to)
    list.current?.children[to]?.scrollIntoView({ block: "nearest" })
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => onOpenChange(o)}>
      <Dialog.Portal container={adminRoot}>
        <Dialog.Backdrop className="ad-backdrop" />
        <Dialog.Popup className="ad-dialog ad-find">
          <Dialog.Title className="sr-only">Search the admin</Dialog.Title>
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls="ad-find-list"
            aria-activedescendant={results.length ? `ad-find-${active}` : undefined}
            aria-label="Search jobs, clients and pages"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search jobs, clients and pages"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setAt(0)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                move(1)
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                move(-1)
              } else if (e.key === "Enter") {
                e.preventDefault()
                go(results[active])
              }
            }}
          />
          <ul id="ad-find-list" role="listbox" aria-label="Results" ref={list}>
            {results.map((item, i) => (
              <li
                key={item.href}
                id={`ad-find-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setAt(i)}
                onClick={() => go(item)}
              >
                <span className="min-w-0">
                  <b className="block font-semibold">{item.title}</b>
                  <span className="ad-muted ad-small">{item.detail}</span>
                </span>
                <span className="ad-mono ad-muted shrink-0">{item.kind}</span>
              </li>
            ))}
          </ul>
          <p role="status" className="ad-muted ad-small px-5 pb-4 empty:hidden">
            {problem
              ? "Jobs and clients couldn't be loaded. Close this and try again."
              : !records
                ? "Loading jobs and clients"
                : !results.length
                  ? `Nothing matches “${query}”.`
                  : ""}
          </p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
