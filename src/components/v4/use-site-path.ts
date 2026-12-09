"use client"

/**
 * The public URL path of the current page. The site's pages live in src/app/v4 and are served
 * at clean URLs by rewrites (next.config.ts). During server rendering usePathname() can report
 * the internal /v4 path while the browser reports the clean one, so normalise to the clean path
 * to keep server and client output identical (no hydration mismatch).
 */
import { usePathname } from "next/navigation"

export function toSitePath(pathname: string) {
  const p = pathname.replace(/^\/v4(?=\/|$)/, "").replace(/(.)\/$/, "$1")
  return p || "/"
}

export function useSitePath() {
  return toSitePath(usePathname() ?? "/")
}
