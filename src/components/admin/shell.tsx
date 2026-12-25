"use client"

/**
 * The frame around every admin page: an ink sidebar on wide screens, a bottom bar on phones, and
 * search from anywhere (Ctrl K or ⌘K). It holds no client data, so it can't leak any and never has
 * to reload when moving between renders and clients.
 */
import { House, Images, LogOut, Megaphone, Search, SquareArrowOutUpRight, HardDrive } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { Wordmark } from "@/components/v4/logo"

import { useNavCounts } from "./counts"
import { Finder } from "./finder"
import { useReady } from "./overlay"
import { ToastProvider } from "./toast"

const NAV = [
  { href: "/admin", label: "Today", icon: House, count: null },
  { href: "/admin/renders", label: "Renders", icon: Images, count: "renders" },
  { href: "/admin/clients", label: "Clients", icon: Megaphone, count: "clients" },
  { href: "/admin/storage", label: "Storage", icon: HardDrive, count: null },
] as const

function useNav() {
  const pathname = usePathname()
  const counts = useNavCounts()
  return NAV.map((n) => {
    const here = pathname === n.href
    const inside = n.href !== "/admin" && pathname.startsWith(`${n.href}/`)
    return {
      ...n,
      current: here ? ("page" as const) : inside ? ("true" as const) : undefined,
      number: n.count ? counts[n.count] : 0,
    }
  })
}

const Count = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="ad-count">
      {n}
      <span className="sr-only"> need{n === 1 ? "s" : ""} you</span>
    </span>
  ) : null

export function AdminShell({ children }: { children: React.ReactNode }) {
  const nav = useNav()
  const [finding, setFinding] = useState(false)
  const mac = useReady() && /Mac|iPhone|iPad/.test(navigator.platform)
  return (
    <ToastProvider>
      <a
        href="#main"
        className="sk-label sr-only z-[96] rounded-sk-button bg-sk-ink px-4 py-4 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="ad-frame">
        <aside className="ad-side sk-on-dark">
          <Link href="/admin" className="ad-brand" aria-label="Scalr admin, first page">
            <Wordmark />
            <span className="ad-mono text-sk-muted-dark">Admin</span>
          </Link>
          <nav aria-label="Admin">
            <button type="button" className="ad-side-link" onClick={() => setFinding(true)} aria-keyshortcuts="Control+K Meta+K">
              <Search aria-hidden="true" />
              Search
              <kbd aria-hidden="true">{mac ? "⌘K" : "Ctrl K"}</kbd>
            </button>
            {nav.map(({ href, label, icon: Icon, current, number }) => (
              <Link key={href} href={href} className="ad-side-link" aria-current={current}>
                <Icon aria-hidden="true" />
                {label}
                <Count n={number} />
              </Link>
            ))}
          </nav>
          <div className="ad-side-foot">
            <a href="/" target="_blank" rel="noopener" className="ad-side-link">
              <SquareArrowOutUpRight aria-hidden="true" />
              View the site
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {/* Plain link: a prefetched sign-out would sign you out. */}
            <a href="/api/renders/admin?logout=1" className="ad-side-link">
              <LogOut aria-hidden="true" />
              Sign out
            </a>
          </div>
        </aside>

        <main id="main" tabIndex={-1} className="ad-main">
          <div className="ad-top">
            <Link href="/admin" className="ad-brand" aria-label="Scalr admin, first page">
              <Wordmark />
              <span className="ad-mono ad-muted">Admin</span>
            </Link>
            <div className="ad-actions">
              <button type="button" className="ad-btn ad-btn--line ad-btn--icon" aria-label="Search" onClick={() => setFinding(true)}>
                <Search aria-hidden="true" />
              </button>
              <a href="/api/renders/admin?logout=1" className="ad-btn ad-btn--line ad-btn--icon" aria-label="Sign out">
                <LogOut aria-hidden="true" />
              </a>
            </div>
          </div>
          {children}
        </main>

        <nav className="ad-bar sk-on-dark" aria-label="Admin">
          {nav.map(({ href, label, icon: Icon, current, number }) => (
            <Link key={href} href={href} aria-current={current}>
              <Icon aria-hidden="true" className="size-5" />
              {label}
              <Count n={number} />
            </Link>
          ))}
        </nav>
      </div>
      <Finder open={finding} onOpenChange={setFinding} />
    </ToastProvider>
  )
}
