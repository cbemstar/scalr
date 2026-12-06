/**
 * Testimonials — real public LinkedIn recommendations (see src/content/shared/testimonials.ts).
 * Layout: row 1 = [feature | card card], row 2 = [feature | feature] at desktop.
 */
import { recommendations, type Recommendation } from "@/content/shared/testimonials"

export type Testimonial = Recommendation & {
  /** "feature" = large dark card; "card" = white card. */
  variant: "feature" | "card"
  /** Hidden below 1200px. */
  desktopOnly?: boolean
}

const variantFor: Record<string, Testimonial["variant"]> = {
  "matt-innes": "feature",
  "jeremy-caird": "feature",
  "courtney-hubbard": "feature",
}

export const testimonials: Testimonial[] = recommendations.map((r) => ({
  ...r,
  variant: variantFor[r.id] ?? "card",
}))

export { recommendationsSource } from "@/content/shared/testimonials"
