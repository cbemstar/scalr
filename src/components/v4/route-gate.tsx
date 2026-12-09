"use client"

/**
 * Hides layout-level content on given routes. The v4 layout uses it to drop the shared
 * contact block on /contact, which has its own full contact form (no duplicate forms).
 * Children stay server components; only this wrapper reads the pathname.
 */
import { useSitePath } from "./use-site-path"

export function HideOn({ paths, children }: { paths: readonly string[]; children: React.ReactNode }) {
  const pathname = useSitePath()
  if (paths.includes(pathname)) return null
  return <>{children}</>
}
