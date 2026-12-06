"use client"

/**
 * Section eyebrow — a quiet editorial label: a small accent dot, then an uppercase label with
 * a slow highlight sweep (Shiny Text from Blank by Craftwork, see ./shiny-text.tsx).
 * “Light” sits on the light page/surface, “Dark” on ink sections.
 *
 * Contrast: the resting colour alone meets 4.5:1 (light #6E6E86 on #F6F6F8 ≈ 4.6:1, on #FFF
 * ≈ 5.0:1; dark #B4B4C4 on #050505 ≈ 10:1); the sweep only moves toward higher contrast
 * (ink / white). With reduced motion the label stays still.
 */
import { cn } from "@/lib/utils"

import { ShinyText } from "./shiny-text"

export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode
  tone?: "light" | "dark"
  className?: string
}) {
  const dark = tone === "dark"
  return (
    <p
      className={cn(
        // Inline flow (not flex) so a long label wraps with the dot staying before the first word.
        "w-fit text-[13px] leading-[1.4] font-medium tracking-[0.08em] text-balance uppercase min-[1200px]:text-[14px]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mr-2.5 inline-block size-1.5 rounded-full [vertical-align:0.18em]",
          dark ? "bg-lx-on-dark" : "bg-lx-accent"
        )}
      />
      <ShinyText
        className="inline"
        duration={2.4}
        repeatDelay={4}
        spread={1.5}
        style={
          {
            "--shiny-base": dark ? "#b4b4c4" : "var(--lx-text-muted)",
            "--shiny-highlight": dark ? "#ffffff" : "var(--lx-text)",
          } as React.CSSProperties
        }
      >
        {children}
      </ShinyText>
    </p>
  )
}
