"use client"

/**
 * The admin's table: filters with counts, search, sortable columns and pages. The whole row opens
 * the record; the name is the real link, so the keyboard, a middle click and a screen reader all
 * work. On phones each row becomes a card (see .ad-table--wide).
 *
 * Pattern: Blank by Craftwork, Data Table 01. Written for this site.
 */
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search, SearchX } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { Empty } from "./ui"

export type Column<Row> = {
  id: string
  label: string
  cell: (row: Row) => React.ReactNode
  /** What the column sorts by. Leave out for columns that don't sort. */
  sort?: (row: Row) => string | number
  /** Numbers read best largest first. */
  first?: "asc" | "desc"
  right?: boolean
  /** As a card: take a full line, or show the column's name in front, or leave it out. */
  phone?: "full" | "label" | "hide"
}

export type Filter<Row> = { id: string; label: string; test: (row: Row) => boolean; empty: string }

const PER_PAGE = 20

export function DataTable<Row extends { id: string }>({
  rows,
  columns,
  filters,
  filter: initialFilter,
  query: initialQuery = "",
  href,
  words,
  caption,
  searchLabel,
  emptyIcon,
  empty,
}: {
  /** In the order they should show before any column is sorted. */
  rows: Row[]
  columns: Column<Row>[]
  filters: Filter<Row>[]
  filter: string
  query?: string
  href: (row: Row) => string
  /** Text the search looks through. */
  words: (row: Row) => string
  caption: string
  searchLabel: string
  emptyIcon: LucideIcon
  /** With no records at all. */
  empty: { title: string; text: string }
}) {
  const router = useRouter()
  // The address wins over the page's own values: after Back, those can be from an earlier visit.
  const address = useSearchParams()
  const [filter, setFilter] = useState(() => {
    const asked = address.get("view")
    return filters.some((f) => f.id === asked) ? asked! : initialFilter
  })
  const [query, setQuery] = useState(() => address.get("q") ?? initialQuery)
  const [sort, setSort] = useState<{ id: string; dir: "asc" | "desc" } | null>(null)
  const [page, setPage] = useState(0)
  const search = useRef<HTMLInputElement>(null)

  // Keep the view in the address, so Back returns to the same list.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (filter === initialFilter && !url.searchParams.has("view") && !query.trim() && !url.searchParams.has("q")) return
    url.searchParams.set("view", filter)
    if (query.trim()) url.searchParams.set("q", query.trim())
    else url.searchParams.delete("q")
    if (url.href !== window.location.href) window.history.replaceState(null, "", url)
  }, [filter, query, initialFilter])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [role=dialog]")
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const matching = useMemo(() => {
    const parts = query.toLowerCase().split(/\s+/).filter(Boolean)
    return parts.length ? rows.filter((r) => parts.every((p) => words(r).toLowerCase().includes(p))) : rows
  }, [rows, query, words])

  const active = filters.find((f) => f.id === filter) ?? filters[filters.length - 1]
  const shown = useMemo(() => {
    const list = matching.filter(active.test)
    const by = sort ? columns.find((c) => c.id === sort.id)?.sort : undefined
    if (!sort || !by) return list
    const dir = sort.dir === "asc" ? 1 : -1
    return [...list].sort((a, b) => {
      const [x, y] = [by(a), by(b)]
      return (typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y)) * dir
    })
  }, [matching, active, sort, columns])

  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const at = Math.min(page, pages - 1)
  const visible = shown.slice(at * PER_PAGE, (at + 1) * PER_PAGE)

  const onSort = (c: Column<Row>) => {
    const first = c.first ?? "asc"
    setPage(0)
    setSort((s) => (s?.id !== c.id ? { id: c.id, dir: first } : s.dir === first ? { id: c.id, dir: first === "asc" ? "desc" : "asc" } : null))
  }

  if (!rows.length) {
    return (
      <div className="ad-tablecard">
        <Empty icon={emptyIcon} title={empty.title}>
          {empty.text}
        </Empty>
      </div>
    )
  }

  return (
    <div className="ad-tablecard">
      <div className="ad-toolbar">
        <div className="ad-filters" role="group" aria-label="Show">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className="ad-filter"
              aria-pressed={f.id === active.id}
              onClick={() => {
                setFilter(f.id)
                setPage(0)
              }}
            >
              {f.label}
              <span>{matching.filter(f.test).length}</span>
            </button>
          ))}
        </div>
        <div className="ad-search" role="search">
          <Search aria-hidden="true" />
          <input
            ref={search}
            type="search"
            className="ad-input"
            aria-label={searchLabel}
            aria-keyshortcuts="/"
            placeholder={searchLabel}
            value={query}
            onChange={(e) => {
              // A search looks everywhere, whichever filter was on.
              if (!query && e.target.value) setFilter("all")
              setQuery(e.target.value)
              setPage(0)
            }}
          />
        </div>
      </div>

      {visible.length ? (
        <table className="ad-table ad-table--go ad-table--wide">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => {
                const on = sort?.id === c.id ? sort.dir : null
                const Icon = on === "asc" ? ArrowUp : on === "desc" ? ArrowDown : ChevronsUpDown
                return (
                  <th
                    key={c.id}
                    scope="col"
                    className={cn("ad-mono", c.right && "ad-right")}
                    aria-sort={on ? (on === "asc" ? "ascending" : "descending") : undefined}
                  >
                    {c.sort ? (
                      <button type="button" className="ad-sort" onClick={() => onSort(c)}>
                        {c.label}
                        <Icon aria-hidden="true" />
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={row.id}
                onClick={(e) => {
                  // The link looks after itself, and selecting text isn't a click on the row.
                  if ((e.target as HTMLElement).closest("a, button") || window.getSelection()?.toString()) return
                  if (e.metaKey || e.ctrlKey) window.open(href(row), "_blank", "noopener")
                  else router.push(href(row))
                }}
              >
                {columns.map((c) => (
                  <td
                    key={c.id}
                    data-label={c.phone === "label" ? c.label : undefined}
                    className={cn(c.right && "ad-right", c.phone === "full" && "ad-full", c.phone === "hide" && "ad-hide-card")}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Empty icon={query ? SearchX : emptyIcon} title={query ? `Nothing matches “${query.trim()}”` : active.empty}>
          {query ? (
            <button
              type="button"
              className="ad-link cursor-pointer"
              onClick={() => {
                setQuery("")
                setFilter("all")
                search.current?.focus()
              }}
            >
              Clear the search and show all
            </button>
          ) : null}
        </Empty>
      )}

      <div className="ad-foot">
        <span role="status">
          {shown.length > PER_PAGE
            ? `${at * PER_PAGE + 1} to ${at * PER_PAGE + visible.length} of ${shown.length}`
            : `${shown.length} shown`}
        </span>
        {pages > 1 ? (
          <span className="ad-actions">
            <button type="button" className="ad-btn ad-btn--quiet ad-btn--icon" aria-label="Previous page" disabled={at === 0} onClick={() => setPage(at - 1)}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <span className="ad-num">
              Page {at + 1} of {pages}
            </span>
            <button type="button" className="ad-btn ad-btn--quiet ad-btn--icon" aria-label="Next page" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>
              <ChevronRight aria-hidden="true" />
            </button>
          </span>
        ) : null}
      </div>
    </div>
  )
}
