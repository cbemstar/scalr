/** Small pill label above section headings — “Light” (white) or “Dark” (button navy). */
import { cn } from "@/lib/utils"

export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <p
      className={cn(
        "lx-small inline-flex w-fit items-center rounded-lx-pill px-3 py-1.5 font-medium",
        tone === "light" ? "bg-lx-surface text-lx-accent" : "bg-lx-button text-white",
        className
      )}
    >
      {children}
    </p>
  )
}
