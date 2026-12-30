"use client"

/**
 * STORCK header, two layers:
 *
 * 1. Main nav — absolute, top 40, padding 0/40 (inside the home hero card). Logo left; on the
 *    right a pill (r16, padding 4) holding the hamburger and the “Let’s talk” button (phone:
 *    hamburger only). `tone="light"` sits on the dark hero; inner pages use `tone="dark"`.
 * 2. Reveal nav — fixed 90px bar on the page background that springs in (y −120 → 0) once the
 *    page scrolls past `#nav-trigger` (or 600px when a page has none) and hides above it.
 *    The pill inverts: dark pill, white button.
 *
 * Phase 2: inner pages need nothing extra — the tone follows the route (dark on all but home).
 */
import { useEffect, useState } from "react"
import { motion, useMotionValueEvent, useScroll } from "motion/react"

import { mainCta, v4Routes } from "@/content/v4/site"
import { cn } from "@/lib/utils"

import { Button } from "./button"
import { Logo } from "./logo"
import { MENU_ID, useMenu } from "./menu"
import { skSpring } from "./motion"
import { useSitePath } from "./use-site-path"

export const NAV_TRIGGER_ID = "nav-trigger"

function Hamburger({ tone, className }: { tone: "onLight" | "onDark"; className?: string }) {
  const { open, openMenu } = useMenu()
  const line = cn(
    "absolute left-1/2 h-px w-[30px] -translate-x-1/2 transition-all duration-300 ease-[var(--sk-ease-spring)]",
    tone === "onLight" ? "bg-sk-ink" : "bg-white"
  )
  return (
    <button
      type="button"
      onClick={(e) => openMenu(e.currentTarget)}
      aria-label="Open menu"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={MENU_ID}
      className={cn(
        "group relative flex size-[50px] shrink-0 items-center justify-center rounded-sk-button",
        tone === "onDark" && "sk-focus-light",
        className
      )}
    >
      <span className={cn(line, "top-[21px] group-hover:top-[17px] group-focus-visible:top-[17px]")} />
      <span
        className={cn(
          line,
          "top-[27px] group-hover:top-[25px] group-hover:w-[15px] group-focus-visible:top-[25px] group-focus-visible:w-[15px]"
        )}
      />
      <span className={cn(line, "top-[33px] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")} />
    </button>
  )
}

const ctaClass =
  "min-w-0 shrink-0 gap-3 px-4 whitespace-nowrap max-[399px]:[&>span:last-child]:hidden min-[810px]:min-w-[140px] min-[810px]:gap-4"

function NavPill({ inverted }: { inverted: boolean }) {
  const cta = mainCta(useSitePath())
  const variant = inverted ? "light" : "dark"
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-sk-panel p-1",
        inverted ? "bg-sk-ink" : "bg-white"
      )}
    >
      <Hamburger tone={inverted ? "onDark" : "onLight"} className="mx-0.5" />
      {/* The full label needs tablet width; phones get the short one. Only one is ever shown. */}
      <Button
        href={cta.href}
        label={cta.short}
        variant={variant}
        className={cn(ctaClass, "max-[359px]:px-3 max-[359px]:text-[13px] min-[810px]:hidden")}
      />
      <Button href={cta.href} label={cta.label} variant={variant} className={cn(ctaClass, "max-[809px]:hidden")} />
    </div>
  )
}

export function Header() {
  const pathname = useSitePath()
  // Pages that open on a dark hero panel get the light logo.
  // That includes /renders and its landing pages, but not the client review, studio, interactive 3D, 3D home configurator, AI accuracy, what-to-send or terms pages.
  const onRendersHero =
    pathname === v4Routes.aiRenders ||
    (pathname.startsWith(`${v4Routes.aiRenders}/`) &&
      !pathname.startsWith(`${v4Routes.aiRenders}/preview`) &&
      !pathname.startsWith(`${v4Routes.aiRenders}/studio`) &&
      pathname !== v4Routes.interactive3d &&
      pathname !== v4Routes.homeConfigurator &&
      pathname !== v4Routes.renderAccuracy &&
      pathname !== v4Routes.renderBrief &&
      pathname !== v4Routes.renderTerms)
  const onHero = pathname === v4Routes.home || pathname === v4Routes.monthlySupport || onRendersHero
  const { scrollY } = useScroll()
  const [shown, setShown] = useState(false)
  const [threshold, setThreshold] = useState(600)

  useEffect(() => {
    const measure = () => {
      const el = document.getElementById(NAV_TRIGGER_ID)
      setThreshold(el ? el.getBoundingClientRect().top + window.scrollY : 600)
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [pathname])

  useMotionValueEvent(scrollY, "change", (y) => setShown(y > threshold))

  return (
    <header>
      {/* 1. Main nav (scrolls with the page) */}
      <div className="absolute inset-x-0 top-0 z-40">
        <div className="mx-auto flex h-[58px] max-w-[1440px] items-center justify-between gap-3 px-3 pt-0 mt-6 min-[360px]:px-4 min-[400px]:px-6 min-[810px]:mt-10 min-[810px]:px-10">
          <Logo tone={onHero ? "light" : "dark"} />
          <NavPill inverted={false} />
        </div>
      </div>

      {/* 2. Reveal nav (fixed) */}
      <motion.div
        className="fixed inset-x-0 top-0 z-50 rounded-b-sk-large bg-sk-bg"
        initial={false}
        animate={shown ? { y: 0, opacity: 1 } : { y: -120, opacity: 0 }}
        transition={skSpring.header}
        style={{ pointerEvents: shown ? "auto" : "none" }}
        inert={!shown}
        aria-hidden={!shown}
      >
        <div className="sk-container flex h-[90px] items-center justify-between gap-3">
          <Logo tone="dark" />
          <NavPill inverted />
        </div>
      </motion.div>
    </header>
  )
}
