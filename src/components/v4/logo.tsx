/** Scalr wordmark in the brand typeface (`font-logo`, loaded by the root layout). */
import Link from "next/link"

import { v4Brand } from "@/content/v4/site"
import { cn } from "@/lib/utils"

export function Wordmark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("font-logo leading-none tracking-tight", className)}>
      {v4Brand.name}
    </span>
  )
}

export function Logo({
  className,
  tone = "dark",
  onClick,
}: {
  className?: string
  tone?: "dark" | "light"
  onClick?: () => void
}) {
  return (
    <Link
      href={v4Brand.href}
      onClick={onClick}
      aria-label={`${v4Brand.name} — home`}
      className={cn(
        "inline-flex min-h-11 items-center transition-opacity duration-[var(--sk-duration-fast)] hover:opacity-60",
        tone === "light" ? "text-white sk-focus-light" : "text-sk-ink",
        className
      )}
    >
      <Wordmark className="text-[34px] max-[359px]:text-[30px] min-[810px]:text-[40px]" />
    </Link>
  )
}
