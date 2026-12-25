"use client"

/**
 * A record's page: the sections of work as tabs, and the yellow note that says what's next. It opens
 * on the tab the next step is in. Every tab stays on the page, so words typed in one are still there
 * after looking at another, and the open tab is kept in the address for reloads and links.
 */
import { Tabs } from "@base-ui/react/tabs"
import { useSearchParams } from "next/navigation"
import { createContext, useCallback, useContext, useState } from "react"

import { StickyNote, type NoteIcon, type NoteTone } from "@/components/v4/sticky-note"
import type { NextStep, Tone } from "@/lib/v4/admin-jobs"

const OpenTab = createContext<(tab: string) => void>(() => {})

export type WorkTab = { id: string; label: string; count?: number; content: React.ReactNode }

const NOTE: Record<Tone, { tone: NoteTone; icon: NoteIcon; heading: string }> = {
  act: { tone: "note", icon: "flag", heading: "Next step" },
  alert: { tone: "note", icon: "flag", heading: "Someone's waiting" },
  wait: { tone: "cream", icon: "target", heading: "Waiting" },
  done: { tone: "mint", icon: "star", heading: "All done" },
}

function NextNote({ next }: { next: NextStep }) {
  const open = useContext(OpenTab)
  const look = NOTE[next.tone]
  return (
    <StickyNote icon={look.icon} tone={look.tone} heading={<h2 className="sk-hand text-[26px] leading-none">{look.heading}</h2>} className="ad-next h-auto">
      <div className="ad-next-body">
        <p>{next.text}</p>
        <button type="button" className="ad-btn ad-btn--ink" onClick={() => open(next.tab)}>
          {next.go}
        </button>
      </div>
    </StickyNote>
  )
}

export function WorkRecord({ tabs, initial, next, rail, label }: { tabs: WorkTab[]; initial: string; next: NextStep; rail: React.ReactNode; label: string }) {
  const asked = useSearchParams().get("tab")
  const [tab, setTab] = useState(() => (tabs.some((t) => t.id === asked) ? asked! : initial))

  const change = useCallback((to: string) => {
    setTab(to)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", to)
    window.history.replaceState(null, "", url)
  }, [])

  /** From the note: open the tab and move there, for the keyboard and for phones, where it's below. */
  const open = useCallback(
    (to: string) => {
      change(to)
      window.requestAnimationFrame(() => {
        const button = document.getElementById(`tab-${to}`)
        button?.focus({ preventScroll: true })
        button?.scrollIntoView({ block: "nearest" })
        if (window.innerWidth < 1200) document.getElementById("work")?.scrollIntoView({ block: "start" })
      })
    },
    [change]
  )

  return (
    <OpenTab.Provider value={open}>
      <div className="ad-record">
        <NextNote next={next} />
        <Tabs.Root value={tab} onValueChange={(v) => change(String(v))} className="ad-work ad-stack scroll-mt-4" id="work">
          <Tabs.List className="ad-filters ad-tabs" aria-label={label}>
            {tabs.map((t) => (
              <Tabs.Tab key={t.id} value={t.id} id={`tab-${t.id}`} className="ad-filter">
                {t.label}
                {t.count ? <span>{t.count}</span> : null}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          {tabs.map((t) => (
            <Tabs.Panel key={t.id} value={t.id} keepMounted className="ad-stack outline-none">
              {t.content}
            </Tabs.Panel>
          ))}
        </Tabs.Root>
        <div className="ad-rail ad-stack">{rail}</div>
      </div>
    </OpenTab.Provider>
  )
}
