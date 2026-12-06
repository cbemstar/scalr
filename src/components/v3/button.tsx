/**
 * Luxina pill button / link with the label-roll hover (CSS, see `.lx-roll` in v3.css).
 * Renders a Next `<Link>` for internal routes, `<a>` for hash/mailto/external, or a `<button>`.
 */
import Link from "next/link"
import type { ComponentPropsWithRef } from "react"

import { cn } from "@/lib/utils"

export type ButtonVariant = "primary" | "secondary" | "pill" | "ink" | "subscribe"

const base =
  "lx-roll-trigger lx-button-text relative inline-flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap select-none transition-[filter,transform] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"

const variants: Record<ButtonVariant, string> = {
  primary: "h-12 rounded-lx-pill bg-lx-button px-5 text-white shadow-[var(--lx-shadow-button)] hover:brightness-110",
  secondary: "h-12 rounded-lx-pill bg-lx-surface px-5 text-lx-text hover:brightness-[0.98]",
  /* Menu / Close — 36px tall; the ::before extends the hit area to ≥44px. */
  pill: "h-[34px] min-[1200px]:h-9 rounded-lx-pill bg-lx-button px-4 text-white overflow-visible before:absolute before:-inset-[6px] before:content-['']",
  ink: "h-12 w-full rounded-lx-field bg-lx-ink px-5 text-white hover:brightness-125",
  subscribe: "h-[52px] rounded-lx-pill bg-lx-button px-[15px] text-white hover:brightness-110",
}

export function buttonClasses(variant: ButtonVariant = "primary", opts: { shadow?: boolean } = {}) {
  return cn(base, variants[variant], opts.shadow && variant === "secondary" && "shadow-[var(--lx-shadow-button)]")
}

/** The doubled label that rolls up on hover. Screen readers hear it once. */
export function RollLabel({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn("lx-roll", className)}>
      <span className="lx-roll__track">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  )
}

type CommonProps = {
  label: string
  variant?: ButtonVariant
  /** Adds the primary drop shadow to a secondary button (used on the dark Services panel). */
  shadow?: boolean
  className?: string
}

type AnchorProps = CommonProps &
  Omit<ComponentPropsWithRef<"a">, "children" | "className"> & { href: string }
type NativeButtonProps = CommonProps &
  Omit<ComponentPropsWithRef<"button">, "children" | "className"> & { href?: undefined }

export type ButtonProps = AnchorProps | NativeButtonProps

function isInternalRoute(href: string) {
  return href.startsWith("/") && !href.startsWith("//")
}

export function Button(props: ButtonProps) {
  const { label, variant = "primary", shadow, className, ...rest } = props
  const classes = cn(buttonClasses(variant, { shadow }), className)
  const content = <RollLabel>{label}</RollLabel>

  if (typeof rest.href === "string") {
    const { href, ...anchorRest } = rest as Omit<AnchorProps, keyof CommonProps>
    if (isInternalRoute(href)) {
      return (
        <Link href={href} className={classes} {...anchorRest}>
          {content}
        </Link>
      )
    }
    return (
      <a href={href} className={classes} {...anchorRest}>
        {content}
      </a>
    )
  }

  const { type = "button", ...buttonRest } = rest as Omit<NativeButtonProps, keyof CommonProps>
  return (
    <button type={type} className={classes} {...buttonRest}>
      {content}
    </button>
  )
}

/** Plain text link with the same roll (footer columns, menu bottom links). */
export function RollLink({
  label,
  href,
  external,
  className,
}: {
  label: string
  href: string
  external?: boolean
  className?: string
}) {
  const classes = cn("lx-roll-trigger inline-flex min-h-11 items-center", className)
  const content = <RollLabel>{label}</RollLabel>
  if (isInternalRoute(href) && !external) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    )
  }
  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  )
}
