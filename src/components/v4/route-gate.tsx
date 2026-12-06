"use client"

/**
 * Hides layout-level content on given routes. The v4 layout uses it to drop the shared
 * contact block on /v4/contact, which has its own full contact form (no duplicate forms).
 * Children stay server components; only this wrapper reads the pathname.
 */
import { usePathname } from "next/navigation"

export function HideOn({ paths, children }: { paths: readonly string[]; children: React.ReactNode }) {
  const pathname = usePathname()
  if (paths.includes(pathname.replace(/\/$/, ""))) return null
  return <>{children}</>
}
