/**
 * "Secure payments by Stripe" trust line, used where people decide to buy (render packs, the pay
 * steps on a client's preview page) and in the footer. Render jobs are the only payments taken on
 * this site, and they all go through Stripe Checkout, so the line is true wherever it shows.
 *
 * The Stripe wordmark must come from Stripe's own logo kit (stripe.com/newsroom/information),
 * unaltered. Until that file is in public/logos/stripe/, the line shows Stripe's name as text.
 */
import Image from "next/image"
import { Lock } from "lucide-react"

import { cn } from "@/lib/utils"

/** Path to Stripe's official wordmark SVG once it's added; null shows the name as text instead. */
const STRIPE_WORDMARK: { light: string; dark: string; width: number; height: number } | null = null

export function StripeBadge({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark"
  return (
    <p
      className={cn(
        "sk-small inline-flex items-center gap-2",
        dark ? "text-sk-muted-dark" : "text-sk-muted",
        className
      )}
    >
      <Lock className="size-4 shrink-0" aria-hidden="true" />
      <span>Secure payments by</span>
      {STRIPE_WORDMARK ? (
        <Image
          src={dark ? STRIPE_WORDMARK.dark : STRIPE_WORDMARK.light}
          alt="Stripe"
          width={STRIPE_WORDMARK.width}
          height={STRIPE_WORDMARK.height}
          className="h-5 w-auto"
        />
      ) : (
        <span className={cn("font-semibold", dark ? "text-sk-paper" : "text-sk-ink")}>Stripe</span>
      )}
    </p>
  )
}
