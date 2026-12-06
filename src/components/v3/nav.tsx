"use client"

/**
 * Fixed top bar: logo left, Menu pill right (no inline links — navigation lives in the overlay).
 * Desktop 76px (padding 20/40); tablet/phone 58px (padding 12/20).
 */
import { Button } from "./button"
import { Logo } from "./logo"
import { MENU_ID, useMenu } from "./menu-overlay"

export function Nav() {
  const { open, toggle, triggerRef } = useMenu()
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-lx-bg">
      <nav
        aria-label="Site"
        className="mx-auto flex h-[58px] max-w-[1440px] items-center justify-between px-5 min-[1200px]:h-[76px] min-[1200px]:px-10"
      >
        <Logo />
        <Button
          ref={triggerRef}
          label="Menu"
          variant="pill"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={MENU_ID}
          aria-haspopup="dialog"
        />
      </nav>
    </header>
  )
}
