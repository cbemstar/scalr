/**
 * STORCK “Button/Fill”: DM Mono uppercase label, radius 12, a 4px dot after the label.
 * Hover/focus: the label rolls up while a copy rises in from below-left, the dot shrinks and
 * fades, and an 18px arrow circle slides in from the left (spring bounce .2 / .4s, CSS).
 *
 * Renders a Next <Link> when `href` is set (external links open in a new tab), else a <button>.
 * Variants: `dark` (ink fill, white text) · `light` (white fill, ink text).
 */
import Link from "next/link"

import { cn } from "@/lib/utils"

import { ArrowRight } from "./icons"

type Variant = "dark" | "light"

type CommonProps = {
  label: string
  variant?: Variant
  /** Stretch to the container width (forms, cards). */
  block?: boolean
  className?: string
}

type ButtonAsLink = CommonProps & {
  href: string
  external?: boolean
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">

type ButtonAsButton = CommonProps & {
  href?: undefined
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">

export type ButtonProps = ButtonAsLink | ButtonAsButton

const variants: Record<Variant, { root: string; arrow: string }> = {
  dark: {
    root: "bg-sk-ink text-white hover:bg-sk-dark-2",
    arrow: "bg-white text-sk-ink",
  },
  light: {
    root: "bg-white text-sk-ink hover:bg-sk-surface-2",
    arrow: "bg-sk-ink text-white",
  },
}

export function ButtonInner({ label, arrowClass }: { label: string; arrowClass: string }) {
  return (
    <>
      <span className="sk-roll">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
      <span className="relative ml-auto flex size-[18px] shrink-0 items-center justify-center pl-0">
        <span className="sk-btn-dot absolute" aria-hidden="true" />
        <span
          aria-hidden="true"
          className={cn("sk-btn-arrow absolute flex size-[18px] items-center justify-center rounded-full", arrowClass)}
        >
          <ArrowRight className="size-3" strokeWidth={2.4} />
        </span>
      </span>
    </>
  )
}

export function Button(props: ButtonProps) {
  const { label, variant = "dark", block, className } = props
  const v = variants[variant]
  const classes = cn(
    "sk-roll-trigger sk-label inline-flex min-h-[50px] max-w-full items-center gap-6 overflow-hidden rounded-sk-button px-4 py-2.5 text-left transition-colors duration-[var(--sk-duration-fast)]",
    block ? "w-full" : "w-fit",
    v.root,
    className
  )

  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { label: _l, variant: _v, block: _b, className: _c, href, external, ...anchor } = props
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      const newTab = external || /^https?:/.test(href)
      return (
        <a
          href={href}
          className={classes}
          {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...anchor}
        >
          <ButtonInner label={label} arrowClass={v.arrow} />
          {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </a>
      )
    }
    return (
      <Link href={href} className={classes} {...anchor}>
        <ButtonInner label={label} arrowClass={v.arrow} />
      </Link>
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { label: _l, variant: _v, block: _b, className: _c, type = "button", ...button } = props
  return (
    <button type={type} className={classes} {...button}>
      <ButtonInner label={label} arrowClass={v.arrow} />
    </button>
  )
}
