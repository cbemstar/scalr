/**
 * Testimonials — ALL entries are Luxina template placeholders (invented people and quotes).
 * They must not ship as real testimonials. TODO: replace with real, client-approved quotes
 * (with written sign-off) before this page goes live.
 */
import type { ImageAsset } from "./home"

export type Testimonial = {
  id: string
  quote: string
  name: string
  role: string
  /** "feature" = large image card; "card" = white card with a small avatar. */
  variant: "feature" | "card"
  image: ImageAsset
  /** Hidden below 1200px (matches the reference's phone/tablet layout). */
  desktopOnly?: boolean
  placeholder: true
}

export const testimonials: Testimonial[] = [
  // TODO: replace with real testimonial
  {
    id: "theo",
    quote: "“Working with this team was a game-changer. The strategy, the visuals, the attention to detail — it all came together beautifully. We finally feel proud of how we show up.”",
    name: "Theo Gardner",
    role: "Founder at North & Nest",
    variant: "feature",
    image: { src: "/v3/testimonial-feature-1.jpg", alt: "", width: 1200, height: 834 },
    placeholder: true,
  },
  // TODO: replace with real testimonial
  {
    id: "lila",
    quote: "“From day one, they just got us. The brand we launched is bold, fresh, and exactly what we needed to stand out. Our audience responded instantly.”",
    name: "Lila Monroe",
    role: "Founder at Evolve Skincare",
    variant: "card",
    image: { src: "/v3/testimonial-avatar-1.png", alt: "", width: 1200, height: 992 },
    placeholder: true,
  },
  // TODO: replace with real testimonial
  {
    id: "maya",
    quote: "“They didn’t just design a logo — they built a brand we believe in. Everything feels intentional and perfectly aligned with our mission.”",
    name: "Maya Chen",
    role: "Creative Director at Grove",
    variant: "card",
    image: { src: "/v3/testimonial-avatar-2.jpg", alt: "", width: 1200, height: 1200 },
    placeholder: true,
  },
  // TODO: replace with real testimonial
  {
    id: "felix",
    quote: "“I was blown away by their process. It was clear, collaborative, and surprisingly fun. The final brand identity has elevated our entire presence.”",
    name: "Felix Hart",
    role: "CEO at Driplo",
    variant: "card",
    image: { src: "/v3/testimonial-avatar-3.png", alt: "", width: 1200, height: 1200 },
    placeholder: true,
  },
  // TODO: replace with real testimonial
  {
    id: "serena",
    quote: "“Our rebrand turned out better than we imagined. We’ve seen an increase in customer trust, engagement, and overall confidence in our brand.”",
    name: "Serena Valdez",
    role: "Founder at Arcwell",
    variant: "card",
    image: { src: "/v3/testimonial-avatar-4.jpg", alt: "", width: 1200, height: 992 },
    placeholder: true,
  },
  // TODO: replace with real testimonial
  {
    id: "jamie",
    quote: "“Partnering with this studio was the best decision we made. Our brand finally reflects the bold vision we had in mind — and our audience noticed instantly.”",
    name: "Jamie Liu",
    role: "Founder at Noma Wellness",
    variant: "feature",
    image: { src: "/v3/testimonial-feature-2.jpg", alt: "", width: 1200, height: 840 },
    desktopOnly: true,
    placeholder: true,
  },
]
