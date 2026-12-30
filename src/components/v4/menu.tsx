"use client"

/**
 * Menu overlay (STORCK): full-screen rgba(10,10,10,.94) backdrop (click closes) and a white
 * panel (r16, padding 40, gap 32) — desktop top/right 40 × 600px, tablet 90vw, phone full width
 * minus 12px. The panel grows out of the menu button in its top-right corner and folds back
 * into it on close, while the backdrop fades. Under reduced motion both only fade.
 *
 * A11y: modal dialog; focus moves to Close and is trapped; Escape closes; focus returns to the
 * button that opened it; page scroll is locked (native + Lenis `stop()`). While it closes, the
 * dialog is inert and lets clicks through, so the page is usable straight away.
 */
import Link from "next/link"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useLenis } from "lenis/react"
import { AnimatePresence, motion, useIsPresent } from "motion/react"

import { menuPages, menuRows, menuServices, socialLinks, type NavLink } from "@/content/v4/site"
import { cn } from "@/lib/utils"

import { ArrowRight, Close, socialIcons } from "./icons"
import { skEase, useSkReducedMotion } from "./motion"
import { useSitePath } from "./use-site-path"

export const MENU_ID = "sk-menu"

type MenuContextValue = {
  open: boolean
  openMenu: (opener: HTMLElement | null) => void
  close: () => void
}

const MenuContext = createContext<MenuContextValue | null>(null)

export function useMenu() {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error("useMenu must be used inside <MenuProvider>")
  return ctx
}

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLElement | null>(null)
  const openMenu = useCallback((opener: HTMLElement | null) => {
    openerRef.current = opener
    setOpen(true)
  }, [])
  const close = useCallback(() => {
    setOpen(false)
    // Return focus once the dialog has gone inert (it stays mounted while it animates out).
    requestAnimationFrame(() => openerRef.current?.focus())
  }, [])
  const value = useMemo(() => ({ open, openMenu, close }), [open, openMenu, close])
  return (
    <MenuContext.Provider value={value}>
      {children}
      <AnimatePresence>{open ? <MenuOverlay key="menu" /> : null}</AnimatePresence>
    </MenuContext.Provider>
  )
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Panel clip: about the size of the header pill, and the whole panel. */
const CLIP_CLOSED = "inset(0% 0% 90% 64% round 16px)"
const CLIP_OPEN = "inset(0% 0% 0% 0% round 16px)"

const openTransition = { duration: 0.5, ease: skEase.out }
const closeTransition = { duration: 0.3, ease: skEase.standard }

/** A menu link: a dot slides in on hover, on focus and on the current page. */
function MenuLink({
  link,
  current,
  onClick,
  className,
}: {
  link: NavLink
  current: boolean
  onClick: () => void
  className: string
}) {
  return (
    <Link
      href={link.href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className={cn("group inline-flex min-h-11 items-center", className)}
    >
      <span
        aria-hidden="true"
        className="mr-0 size-0 shrink-0 rounded-full bg-sk-ink transition-all duration-300 ease-[var(--sk-ease-spring)] group-hover:mr-3 group-hover:size-2 group-focus-visible:mr-3 group-focus-visible:size-2 group-aria-[current=page]:mr-3 group-aria-[current=page]:size-2"
      />
      {link.label}
    </Link>
  )
}

function MenuOverlay() {
  const { close } = useMenu()
  // False while the closing animation plays.
  const open = useIsPresent()
  const reduced = useSkReducedMotion()
  const lenis = useLenis()
  const pathname = useSitePath()
  const panelRef = useRef<HTMLDivElement>(null)

  // Scroll lock + initial focus.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = "hidden"
    lenis?.stop()
    panelRef.current?.querySelector<HTMLElement>("[data-menu-close]")?.focus()
    return () => {
      root.style.overflow = prev
      lenis?.start()
    }
  }, [open, lenis])

  // Escape closes; Tab cycles inside the panel.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== "Tab" || !panelRef.current) return
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !panelRef.current.contains(active))) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, close])

  const panelClosed = reduced ? { opacity: 0 } : { opacity: 0, clipPath: CLIP_CLOSED }
  const panelOpen = reduced ? { opacity: 1 } : { opacity: 1, clipPath: CLIP_OPEN }

  const isCurrent = (href: string) => href === pathname

  return (
    <div id={MENU_ID} inert={!open} className={cn("fixed inset-0 z-[70]", !open && "pointer-events-none")}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-sk-backdrop"
        onClick={close}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.3, ease: skEase.out } }}
        exit={{ opacity: 0, transition: closeTransition }}
      />
      <motion.div
        ref={panelRef}
        initial={panelClosed}
        animate={{
          ...panelOpen,
          transition: { ...openTransition, opacity: { duration: 0.12 } },
        }}
        exit={{
          ...panelClosed,
          // Stay solid while folding up, then fade over the last third.
          transition: { ...closeTransition, opacity: { duration: 0.1, delay: reduced ? 0 : 0.2 } },
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
        className={cn(
          "absolute flex max-h-[calc(100dvh-24px)] flex-col gap-7 overflow-y-auto rounded-sk-panel bg-sk-surface p-6 text-sk-ink",
          "inset-x-3 top-3",
          "min-[810px]:inset-x-auto min-[810px]:top-10 min-[810px]:right-[5vw] min-[810px]:max-h-[calc(100dvh-80px)] min-[810px]:w-[90vw] min-[810px]:gap-8 min-[810px]:p-10",
          "min-[1200px]:right-10 min-[1200px]:w-[600px]"
        )}
      >
        <button
          type="button"
          onClick={close}
          data-menu-close=""
          aria-label="Close menu"
          aria-controls={MENU_ID}
          aria-expanded={true}
          className="-m-2.5 flex size-12 items-center justify-center rounded-sk-pill transition-colors hover:bg-sk-surface-2"
        >
          <Close className="size-7" />
        </button>

        <nav aria-label="Main" className="flex flex-col gap-7 min-[810px]:gap-8">
          <ul className="flex flex-col">
            {menuServices.map((link) => (
              <li key={link.href}>
                <MenuLink link={link} current={isCurrent(link.href)} onClick={close} className="sk-menu-link" />
              </li>
            ))}
          </ul>
          <ul className="grid grid-cols-2 gap-x-4 min-[810px]:grid-cols-3">
            {menuPages.map((link) => (
              <li key={link.href}>
                <MenuLink link={link} current={isCurrent(link.href)} onClick={close} className="sk-h5" />
              </li>
            ))}
          </ul>
        </nav>

        <ul className="flex flex-col">
          {menuRows(pathname).map((row) => {
            const external = /^(mailto:|tel:|https?:)/.test(row.href)
            const inner = (
              <>
                <span className="sk-roll">
                  <span>{row.label}</span>
                  <span aria-hidden="true">{row.label}</span>
                </span>
                <span className="sk-roll ml-auto shrink-0">
                  <span>
                    <ArrowRight className="size-5" />
                  </span>
                  <span aria-hidden="true">
                    <ArrowRight className="size-5" />
                  </span>
                </span>
              </>
            )
            const cls =
              "sk-roll-trigger sk-h5 flex min-h-11 items-center gap-4 py-4"
            return (
              <li key={row.href} className="border-b border-sk-line first:border-t">
                {external ? (
                  <a href={row.href} className={cls} {...(/^https?:/.test(row.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {inner}
                  </a>
                ) : (
                  <Link href={row.href} onClick={close} className={cls}>
                    {inner}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <ul className="flex gap-2">
            {socialLinks.map((s) => {
              const Icon = socialIcons[s.label as keyof typeof socialIcons]
              return (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} (opens in a new tab)`}
                    className="flex size-11 items-center justify-center rounded-sk-pill transition-colors hover:bg-sk-surface-2"
                  >
                    {Icon ? <Icon className="size-6" /> : s.label}
                  </a>
                </li>
              )
            })}
          </ul>
          <p className="sk-body">© {new Date().getFullYear()} Scalr.</p>
        </div>
      </motion.div>
    </div>
  )
}
