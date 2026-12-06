/**
 * Eyebrow + H2 (+ lead) block. Spacing from the reference: eyebrow→title 24px, title→lead 16px.
 * `align="split"` puts an optional action on the right at desktop (Projects/Articles headers).
 */
import { cn } from "@/lib/utils"

import { Button } from "./button"
import { Eyebrow } from "./eyebrow"
import type { SectionHeader } from "@/content/v3/home"

type Props = {
  header: SectionHeader
  id?: string
  align?: "center" | "left" | "split"
  tone?: "light" | "dark"
  /** Max width of the text column in px (reference: 600 centred, 800 split). */
  maxWidth?: number
  className?: string
  /** Show the header's button (centred/left variants put it under the lead). */
  showButton?: boolean
}

export function SectionHeading({
  header,
  id,
  align = "center",
  tone = "light",
  maxWidth,
  className,
  showButton = true,
}: Props) {
  const centred = align === "center"
  const dark = tone === "dark"
  const textMax = maxWidth ?? (centred ? 600 : 800)

  const text = (
    <div
      className={cn("flex flex-col gap-6", centred ? "items-center text-center" : "items-start")}
      style={{ maxWidth: textMax }}
    >
      <Eyebrow tone={dark ? "dark" : "light"}>{header.eyebrow}</Eyebrow>
      <div className={cn("flex flex-col gap-4", centred && "items-center")}>
        <h2 id={id} className={cn("lx-h2", dark ? "text-white" : "text-lx-text")}>
          {header.title}
        </h2>
        {header.lead ? (
          <p className={cn("lx-lead", dark ? "text-lx-on-dark" : "text-lx-muted")}>{header.lead}</p>
        ) : null}
      </div>
    </div>
  )

  const button =
    showButton && header.button ? (
      <Button
        label={header.button.label}
        href={header.button.href}
        variant={header.button.variant ?? "primary"}
        shadow={dark}
      />
    ) : null

  if (align === "split") {
    return (
      <div
        className={cn(
          "flex w-full flex-col items-start gap-8 min-[1200px]:flex-row min-[1200px]:items-end min-[1200px]:justify-between",
          className
        )}
      >
        {text}
        {button}
      </div>
    )
  }

  return (
    <div className={cn("flex w-full flex-col gap-8", centred ? "items-center" : "items-start", className)}>
      {text}
      {button}
    </div>
  )
}
