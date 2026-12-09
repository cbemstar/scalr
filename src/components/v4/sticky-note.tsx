/**
 * STORCK sticky note (About stats, history grid): a tinted card with a darker top band holding
 * an icon (and optionally a heading), a paperclip at top-right and an optional curled corner.
 * Tones map to semantic tokens only: note (yellow), cream, mint, ink.
 */
import { cn } from "@/lib/utils"

import { Flag, Heart, Key, Paperclip, Star, Target } from "./icons"

export const noteIcons = { flag: Flag, target: Target, key: Key, star: Star, heart: Heart } as const
export type NoteIcon = keyof typeof noteIcons
export type NoteTone = "note" | "cream" | "mint" | "ink"

const tones: Record<NoteTone, { body: string; band: string }> = {
  note: { body: "bg-sk-note text-sk-ink", band: "bg-sk-note-band" },
  cream: { body: "bg-sk-cream text-sk-ink", band: "bg-sk-note" },
  mint: { body: "bg-sk-mint text-sk-ink", band: "bg-sk-ink/[0.06]" },
  ink: { body: "sk-on-dark bg-sk-ink text-sk-paper", band: "bg-sk-dark-2" },
}

export function StickyNote({
  icon,
  heading,
  tone = "note",
  curl,
  className,
  children,
  as: Tag = "div",
}: {
  icon: NoteIcon
  /** Text beside the icon in the band (history years). */
  heading?: React.ReactNode
  tone?: NoteTone
  /** Curled bottom-right corner. */
  curl?: boolean
  className?: string
  children: React.ReactNode
  as?: "div" | "figure" | "article"
}) {
  const Icon = noteIcons[icon]
  const t = tones[tone]
  return (
    <Tag
      className={cn("relative flex h-full flex-col rounded-sk-card", t.body, className)}
    >
      <div className={cn("flex h-16 items-center justify-between gap-3 rounded-t-sk-card px-6", t.band)}>
        <div className="flex items-center gap-3">
          <Icon className="size-6 shrink-0" />
          {heading}
        </div>
        <Paperclip className="-mt-3 h-12 w-5 shrink-0 self-start" />
      </div>
      {children}
      {curl ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute right-0 bottom-0 size-9 rounded-tl-[14px] rounded-br-sk-card shadow-[-2px_-2px_4px_rgb(0_0_0/0.06)]",
            tone === "ink" ? "bg-gradient-to-br from-sk-dark-3 to-sk-ink" : "bg-gradient-to-br from-white to-sk-note-band"
          )}
        />
      ) : null}
    </Tag>
  )
}
