/**
 * Generic UI icons (re-drawn from the template's plain icon set: arrow, check, flag, plus,
 * star, key, heart, hash, target, trending-up, paperclip) plus simple social glyphs.
 * All decorative: `aria-hidden`, sized by the caller via className.
 */
type IconProps = { className?: string; strokeWidth?: number }

const base = (className?: string) => ({
  className,
  "aria-hidden": true as const,
  focusable: false as const,
  xmlns: "http://www.w3.org/2000/svg",
})

const stroke = (w = 2) => ({
  fill: "none",
  stroke: "currentColor",
  strokeWidth: w,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
})

export function ArrowRight({ className, strokeWidth }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke(strokeWidth)}>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}

export function CheckCircle({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 26 26" fill="currentColor">
      <path d="M13 0C5.82 0 0 5.82 0 13s5.82 13 13 13 13-5.82 13-13A13.01 13.01 0 0 0 13 0Zm5.708 10.708-7 7a1 1 0 0 1-1.415 0l-3-3a1 1 0 1 1 1.415-1.415L11 15.586l6.293-6.293a1 1 0 0 1 1.415 1.415Z" />
    </svg>
  )
}

export function Flag({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 18 28" fill="currentColor">
      <path d="M.947 0c.523 0 .947.437.947.977v2.409l2.172-.448a10.4 10.4 0 0 1 6.22.589l.522.215a9.4 9.4 0 0 0 5.66.395.9.9 0 0 1 .964.357.98.98 0 0 1 .05 1.055l-1.614 2.775c-.432.743-.648 1.113-.698 1.515a2 2 0 0 0 0 .508c.05.402.266.774.698 1.515l1.97 3.386a.98.98 0 0 1-.646 1.74 11 11 0 0 1-6.727-.47 10.4 10.4 0 0 0-6.218-.589l-2.174.448v10.614c0 .54-.424.977-.947.977S0 27.563 0 27.023V.977C0 .437.424 0 .947 0Z" />
    </svg>
  )
}

export function Star({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
      <path d="m12 2 2.94 6.26 6.86.83-5.06 4.71 1.32 6.79L12 17.27 5.94 20.6l1.32-6.79L2.2 9.09l6.86-.83Z" />
    </svg>
  )
}

export function PlusCircle({ className, strokeWidth }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke(strokeWidth)}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  )
}

export function Close({ className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke(strokeWidth)}>
      <path d="M3 3l18 18M21 3 3 21" />
    </svg>
  )
}

export function Key({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke()}>
      <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78Zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  )
}

export function Heart({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke()}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
    </svg>
  )
}

export function Hash({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke()}>
      <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
    </svg>
  )
}

export function Target({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke()}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

export function TrendingUp({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke()}>
      <path d="m23 6-9.5 9.5-5-5L1 18" />
      <path d="M17 6h6v6" />
    </svg>
  )
}

export function Paperclip({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 11 28" fill="currentColor">
      <path d="M3.714 4.772V2.257c0-.638.481-1.159 1.076-1.159h4.115c.592 0 1.076.519 1.076 1.159v20.495c.001.447-.188.869-.513 1.148L6.35 26.58a1.3 1.3 0 0 1-1.699 0L1.533 23.9a1.5 1.5 0 0 1-.512-1.148V7.033c0-.304-.229-.55-.51-.55S0 6.729 0 7.033v15.719c0 .785.326 1.517.896 2.007l3.118 2.68c.42.36.948.561 1.486.561s1.066-.199 1.486-.561l3.118-2.68c.57-.49.896-1.222.896-2.007V2.257C11 1.012 10.059 0 8.905 0H4.79C3.634 0 2.695 1.014 2.695 2.257v2.515h1.021Z" />
    </svg>
  )
}

export function LinkedIn({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.01c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.65V21h-4V9.75Z" />
    </svg>
  )
}

export function Instagram({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" {...stroke(1.8)}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}

export function Facebook({ className }: IconProps) {
  return (
    <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.55V4.63A21 21 0 0 0 14.25 4.5c-2.24 0-3.77 1.37-3.77 3.88v2.18H7.95v2.94h2.53V21h3.02Z" />
    </svg>
  )
}

export const socialIcons = { LinkedIn, Instagram, Facebook } as const
export const pointIcons = { key: Key, target: Target, heart: Heart, hash: Hash } as const
