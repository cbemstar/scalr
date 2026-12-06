"use client"

/**
 * Menu overlay. Desktop (≥1200px): 600px white drawer from the right. Tablet/phone: a 720px
 * sheet that slides down from the top. Backdrop rgba(0,0,0,.8) fades in behind it.
 *
 * A11y: modal dialog, focus moves to Close and is trapped while open, Escape closes, focus
 * returns to the Menu button, page scroll is locked (native + Lenis), the trigger carries
 * aria-expanded/aria-controls.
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
  type RefObject,
} from "react"
import { AnimatePresence, motion } from "motion/react"
import { useLenis } from "lenis/react"

import { menuLinks, menuSecondaryLinks } from "@/content/v3/site"
import { cn } from "@/lib/utils"

import { Button, RollLink } from "./button"
import { Logo } from "./logo"
import { lxTransition, useIsDesktop, useLxReducedMotion } from "./motion"

export const MENU_ID = "lx-menu"

type MenuContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
}

const MenuContext = createContext<MenuContextValue | null>(null)

export function useMenu() {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error("useMenu must be used inside <MenuProvider>")
  return ctx
}

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const toggle = useCallback(() => setOpen((v) => !v), [])
  const value = useMemo(() => ({ open, setOpen, toggle, triggerRef }), [open, toggle])
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function MenuOverlay() {
  const { open, setOpen, triggerRef } = useMenu()
  const isDesktop = useIsDesktop()
  const reduced = useLxReducedMotion()
  const lenis = useLenis()
  const panelRef = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  const close = useCallback(() => setOpen(false), [setOpen])

  // Scroll lock + focus management.
  useEffect(() => {
    if (open) {
      wasOpen.current = true
      const root = document.documentElement
      const prevOverflow = root.style.overflow
      root.style.overflow = "hidden"
      lenis?.stop()
      const frame = requestAnimationFrame(() => {
        panelRef.current?.querySelector<HTMLElement>("[data-menu-close]")?.focus()
      })
      return () => {
        cancelAnimationFrame(frame)
        root.style.overflow = prevOverflow
        lenis?.start()
      }
    }
    if (wasOpen.current) {
      wasOpen.current = false
      triggerRef.current?.focus()
    }
  }, [open, lenis, triggerRef])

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

  const hidden = isDesktop ? { x: 600, y: 0 } : { x: 0, y: -720 }
  const panelInitial = reduced ? { opacity: 0 } : hidden
  const panelAnimate = reduced ? { opacity: 1 } : { x: 0, y: 0 }

  return (
    <div id={MENU_ID}>
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-50" key="menu">
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-lx-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={lxTransition.backdrop}
              onClick={close}
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              data-lenis-prevent
              className={cn(
                "absolute flex flex-col overflow-y-auto bg-lx-surface",
                "inset-x-0 top-0 h-[720px] max-h-dvh gap-10 px-5 pt-3 pb-10",
                "min-[1200px]:inset-x-auto min-[1200px]:right-0 min-[1200px]:h-dvh min-[1200px]:max-h-none min-[1200px]:w-[600px] min-[1200px]:gap-20 min-[1200px]:p-6 min-[1200px]:pb-20"
              )}
              initial={panelInitial}
              animate={panelAnimate}
              exit={panelInitial}
              transition={lxTransition.menuPanel}
            >
              <div className="flex items-center justify-between">
                <Logo onClick={close} />
                <Button
                  label="Close"
                  variant="pill"
                  onClick={close}
                  data-menu-close=""
                  aria-controls={MENU_ID}
                  aria-expanded={true}
                />
              </div>

              <nav aria-label="Main" className="flex-1 pt-14 min-[1200px]:pt-0">
                <ul className="flex flex-col min-[1200px]:gap-2">
                  {menuLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={close}
                        className="lx-menu-link inline-block text-lx-text transition-colors duration-200 hover:text-lx-accent focus-visible:text-lx-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <ul className="lx-body grid grid-cols-2 gap-x-5 text-lx-text min-[1200px]:flex min-[1200px]:justify-between">
                {menuSecondaryLinks.map((link) => (
                  <li key={link.href}>
                    <RollLink label={link.label} href={link.href} external={link.external} />
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
