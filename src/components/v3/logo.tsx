/** Scalr wordmark (brand typeface) in the Luxina logo slot. Hover → opacity 0.5. */
import Link from "next/link"

import { v3Brand } from "@/content/v3/site"
import { cn } from "@/lib/utils"

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      href={v3Brand.href}
      onClick={onClick}
      aria-label={`${v3Brand.name} — home`}
      className={cn(
        "group inline-flex min-h-11 items-center gap-2 text-lx-text transition-opacity duration-[var(--lx-duration-fast)] ease-[var(--lx-ease-out)] hover:opacity-50",
        className
      )}
    >
      {/* The Scalr wordmark: the brand's own typeface (src/app/fonts/scalr.woff2, loaded as --font-logo in the root layout). */}
      <span aria-hidden="true" className="font-logo text-[26px] leading-none tracking-tight min-[1200px]:text-[30px]">
        {v3Brand.name}
      </span>
    </Link>
  )
}
