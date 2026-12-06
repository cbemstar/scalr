/**
 * Real Scalr projects (live sites), copied from scalr.co.nz. Home shows the first four
 * (`featured`); phase 2's /v4/work lists all and /v4/work/[slug] renders the detail fields.
 */
import { workHref, type ImageAsset } from "./site"

export type Project = {
  slug: string
  name: string
  /** Industry tag shown in the card's mono slot (STORCK shows a year there). */
  sector: string
  /** One-line card subtitle. */
  summary: string
  description: string
  challenge: string
  shipped: string
  stack: string[]
  liveUrl: string
  href: string
  image: ImageAsset
  /**
   * How the detail page frames the one image we have: `browser` puts it in a CSS browser
   * window (site imagery / social previews), `photo` shows it as a plain photograph.
   */
  frame: "browser" | "photo"
  /** Honest caption for the detail-page image (what the image actually is). */
  caption: string
  featured: boolean
}

const project = (p: Omit<Project, "href">): Project => ({ ...p, href: workHref(p.slug) })

export const projects: Project[] = [
  project({
    slug: "signature-homes",
    name: "Signature Homes",
    sector: "Home builder",
    summary: "A premium builder brand, shown without a bloated CMS.",
    description:
      "Showcase site for a home-building brand — clear layouts, strong visuals, and structure built to guide visitors toward enquiry.",
    challenge: "Present a premium builder brand online without a bloated CMS or generic template feel.",
    shipped: "Visual-first layouts and enquiry paths aligned with how people shortlist home builders.",
    stack: ["Webflow", "Brand showcase"],
    liveUrl: "https://signature-homes-duplicate.webflow.io/",
    image: {
      src: "/images/portfolio/signature-homes.webp",
      alt: "Signature Homes website — a new home with a gabled roof set on a green lawn",
      width: 960,
      height: 697,
    },
    frame: "browser",
    caption: "Hero imagery from the Signature Homes site.",
    featured: true,
  }),
  project({
    slug: "madras-square",
    name: "Madras Square",
    sector: "Hospitality",
    summary: "Venue atmosphere and a booking path that’s obvious on mobile.",
    description:
      "Restaurant and venue presence with menus, atmosphere, and booking paths that match how people decide where to eat.",
    challenge: "Convey venue atmosphere and make the next step (book or visit) obvious on mobile.",
    shipped: "Hospitality-led structure, menus, and paths that match how diners compare venues.",
    stack: ["Webflow", "Hospitality"],
    liveUrl: "https://www.madrassquare.co.nz/",
    image: {
      src: "/images/portfolio/madras-square.png",
      alt: "Madras Square — wordmark over cherry blossom on a deep green background",
      width: 1200,
      height: 630,
    },
    frame: "browser",
    caption: "Social preview image from madrassquare.co.nz.",
    featured: true,
  }),
  project({
    slug: "ask-for-licensed",
    name: "Ask for Licensed",
    sector: "Trades & licensing",
    summary: "Trust earned before the phone call.",
    description:
      "Trust-led site for licensed trades — messaging and structure aimed at people comparing providers before they call.",
    challenge: "Earn trust before the phone call — licensing and credibility are the main filter.",
    shipped: "Credibility-first messaging and lead-focused layout for comparison-stage visitors.",
    stack: ["Webflow", "Lead generation"],
    liveUrl: "https://www.askforlicensed.co.nz/",
    image: {
      src: "/images/portfolio/ask-licensed.png",
      alt: "Ask for Licensed — “Don’t just take their word for it” headline beside a bedroom photo",
      width: 1200,
      height: 630,
    },
    frame: "browser",
    caption: "Social preview image from askforlicensed.co.nz.",
    featured: true,
  }),
  project({
    slug: "made-of-gold",
    name: "Made of Gold",
    sector: "Ecommerce",
    summary: "Jewellery ecommerce that feels brand-led.",
    description:
      "Product-led ecommerce experience on Webflow — built to browse, compare, and buy without friction.",
    challenge: "Jewellery ecommerce that feels brand-led — not a one-size catalogue skin.",
    shipped: "Browse-and-buy flows on Webflow with imagery and structure tuned for products.",
    stack: ["Webflow", "Ecommerce"],
    liveUrl: "https://www.madeofgold.co.nz/",
    image: {
      src: "/images/portfolio/made-of-gold.jpg",
      alt: "Made of Gold — two gold rings with green stones on weathered wood",
      width: 1080,
      height: 1620,
    },
    frame: "photo",
    caption: "Product photography from the Made of Gold store.",
    featured: true,
  }),
  project({
    slug: "the-stash",
    name: "The Stash.xyz",
    sector: "Resources",
    summary: "A searchable directory that stays fast as it grows.",
    description:
      "A resources directory built with React and Next.js, deployed on Vercel — fast search, clear categories, built to scale.",
    challenge: "Ship a searchable directory that stays fast as the list grows.",
    shipped: "Next.js on Vercel with category-led IA and search that stays responsive.",
    stack: ["Next.js", "Vercel", "Directory"],
    liveUrl: "https://www.thestash.xyz/",
    image: {
      src: "/images/portfolio/the-stash.png",
      alt: "The Stash — Open Graph image from thestash.xyz",
      width: 1200,
      height: 630,
    },
    frame: "browser",
    caption: "Social preview image from thestash.xyz.",
    featured: false,
  }),
]

export const featuredProjects = projects.filter((p) => p.featured)

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)

/** Filter categories for /v4/work — each project's real industry tag, in list order. */
export const projectCategories = [...new Set(projects.map((p) => p.sector))]

/** Host name for display (“madrassquare.co.nz”). */
export const displayDomain = (url: string) => new URL(url).hostname.replace(/^www\./, "")

/** The next `count` projects after `slug`, wrapping round the list. */
export function nextProjects(slug: string, count = 2): Project[] {
  const i = projects.findIndex((p) => p.slug === slug)
  return [...projects.slice(i + 1), ...projects.slice(0, Math.max(0, i))].slice(0, count)
}
