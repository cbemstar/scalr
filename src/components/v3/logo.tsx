/** Scalr wordmark in the Luxina logo slot: 28px round mark + name. Hover → opacity 0.5. */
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
      <span
        aria-hidden="true"
        className="flex size-7 items-center justify-center rounded-full bg-lx-button font-logo text-[17px] leading-none text-white"
      >
        s
      </span>
      <span aria-hidden="true" className="text-[20px] leading-[1.1] font-semibold min-[1200px]:text-[24px]">
        {v3Brand.name}
      </span>
    </Link>
  )
}
