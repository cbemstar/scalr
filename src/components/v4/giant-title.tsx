/**
 * Giant fit-to-width section title (STORCK “Projects”, “Services”, “Pricing”, “Articles”):
 * 600 weight with a vertical fade to the page background. `tone="dark"` for the services panel.
 */
import { cn } from "@/lib/utils"

import { FitText } from "./fit-text"
import { Reveal } from "./reveal"

export function GiantTitle({
  children,
  id,
  tone = "light",
  className,
  as = "h2",
  estimate,
  decorative,
}: {
  children: string
  id?: string
  tone?: "light" | "dark"
  className?: string
  as?: "h1" | "h2" | "p"
  estimate?: number
  /** Visual only (the section has its own sr-only heading). */
  decorative?: boolean
}) {
  return (
    <Reveal className={cn("-mb-[3%] select-none", className)}>
      <FitText
        as={as}
        id={id}
        estimate={estimate}
        aria-hidden={decorative || undefined}
        className={cn("sk-giant pb-[0.12em]", tone === "dark" && "sk-giant--dark")}
      >
        {children}
      </FitText>
    </Reveal>
  )
}
