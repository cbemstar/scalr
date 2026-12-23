/**
 * Real Scalr projects (live sites), copied from scalr.co.nz. Home shows the first four
 * (`featured`); phase 2's /v4/work lists all and /v4/work/[slug] renders the detail fields.
 */
import { v4Routes, workHref, type ImageAsset, type NavLink } from "./site"

export type ProjectResults = {
  lead: string
  items: { value: string; label: string }[]
  /** Where the figures come from and the period they cover. */
  source: string
}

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
  /** Service pages that cover this kind of work. */
  services?: NavLink[]
  /** Real figures from the client's own account. State the period; leave out if there are none. */
  results?: ProjectResults
  liveUrl: string
  href: string
  image: ImageAsset
  /** Optional phone screenshot, shown beside the desktop one on the detail page. */
  mobileImage?: ImageAsset
  /**
   * How the cover sits in fixed-ratio frames (project cards). Default: `cover`, centred.
   * `contain` shows the whole image (for social images with text) on `background` — use the
   * image's own edge colour so the letterbox reads as part of the artwork. `src` swaps in a
   * tighter crop of the same image made for the card ratio (alt text stays the same).
   */
  cover?: { src?: string; fit?: "cover" | "contain"; position?: string; background?: string }
  /**
   * How the detail page frames the one image we have: `browser` puts it in a CSS browser
   * window (site imagery / social previews), `photo` shows it as a plain photograph.
   */
  frame: "browser" | "photo"
  /** Honest caption for the detail-page image (what the image actually is). */
  caption: string
  featured: boolean
}

const websiteDesign: NavLink = { label: "Website design", href: v4Routes.webDesign }
const googleAds: NavLink = { label: "Google Ads", href: v4Routes.googleAds }
const tradieSites: NavLink = { label: "Websites for tradies", href: v4Routes.tradies }

const project = (p: Omit<Project, "href">): Project => ({ ...p, href: workHref(p.slug) })

export const projects: Project[] = [
  project({
    slug: "jetmaxx",
    name: "Jetmaxx",
    sector: "Trades & home services",
    summary: "A redesign and Google Ads for a Christchurch exterior cleaning team.",
    description:
      "Website redesign and Google Ads for Jetmaxx Water Blasting, a Christchurch-owned exterior cleaning company working across Christchurch and Canterbury.",
    challenge:
      "Turn searches for house washing, roof cleaning and water blasting into quote requests, with one site covering eight services and the areas the team works in.",
    shipped:
      "A page for each service, click-to-call and a free quote form throughout, and Google Ads managed by Scalr with conversion tracking for forms and calls.",
    stack: ["Wix", "Google Ads"],
    services: [googleAds, tradieSites],
    /* Google Ads, campaign "Scalr | Search | Services", 1 Sep to 30 Nov 2026: 1,048 clicks,
       65 "Contact Form Submission" and 22 "Phone Clicks" conversions (87 / 1,048 = 1 in 12). */
    results: {
      lead: "Google Ads in the first three full months after I rebuilt the account.",
      items: [
        { value: "65", label: "quote requests through the website form" },
        { value: "22", label: "taps on the call button" },
        { value: "1 in 12", label: "ad clicks led to a quote request or a call tap" },
      ],
      source: "Google Ads, September to November 2026. Results vary with the season, budget and business.",
    },
    liveUrl: "https://www.jetmaxx.co.nz/",
    image: {
      src: "/images/portfolio/jetmaxx-home.jpg",
      alt: "Jetmaxx home page — “Exterior Cleaning Services in Christchurch & Canterbury” over a photo of a driveway being water blasted",
      width: 1240,
      height: 851,
    },
    // The whole home page hero with rounded corners on Jetmaxx blue, so the card crops nothing.
    cover: { src: "/images/portfolio/jetmaxx-cover.webp", fit: "contain", background: "#1d5e94" },
    frame: "browser",
    caption: "Screenshot of the jetmaxx.co.nz home page, December 2026.",
    featured: true,
  }),
  project({
    slug: "signature-homes",
    name: "Signature Homes",
    sector: "Home builder",
    summary: "A Webflow site for a national home builder, with thousands of items kept in sync.",
    description:
      "Webflow website for Signature Homes, a New Zealand home builder with local teams around the country. I co-developed it as a Digital Strategist at Strategy Creative.",
    challenge:
      "Show house plans, house and land packages and showhomes for every region, without someone updating thousands of items by hand.",
    shipped:
      "I co-developed the Webflow site, set up Airtable and Whalesync to keep thousands of items in sync, and built a small tool that shrinks images so pages stay light. I also co-developed the media strategy.",
    stack: ["Webflow", "Airtable", "Whalesync"],
    services: [websiteDesign],
    liveUrl: "https://www.signature.co.nz/",
    image: {
      src: "/images/portfolio/signature-homes.webp",
      alt: "Signature Homes website — a new home with a gabled roof set on a green lawn",
      width: 960,
      height: 697,
    },
    cover: { position: "50% 60%" },
    frame: "browser",
    caption: "Hero imagery from the Signature Homes site.",
    featured: true,
  }),
  project({
    slug: "madras-square",
    name: "Madras Square",
    sector: "Property development",
    summary: "A landing page for new homes in central Christchurch.",
    description:
      "Landing page for Madras Square, a Mike Greer Homes development of apartments and townhouses in central Christchurch. Strategy Creative designed it and I developed it in Webflow.",
    challenge:
      "Show the location, the homes and the show home on one page, with a clear way to enquire for people arriving from an ad.",
    shipped:
      "The landing page in Webflow, from Strategy Creative’s design: a day in the city, walking times to local spots, the home types, show home hours and an enquiry form. I added smooth scrolling and on-page SEO. Mike Greer Homes also uses it for its ads.",
    stack: ["Webflow", "Landing page"],
    services: [websiteDesign],
    liveUrl: "https://www.madrassquare.co.nz/",
    image: {
      src: "/images/portfolio/madras-square.png",
      alt: "Madras Square — wordmark over cherry blossom on a deep green background",
      width: 1200,
      height: 630,
    },
    cover: { fit: "contain", background: "#36453d" },
    frame: "browser",
    caption: "Social preview image from madrassquare.co.nz.",
    featured: true,
  }),
  project({
    slug: "ask-for-licensed",
    name: "Ask for Licensed",
    sector: "Public awareness",
    summary: "A campaign site for the Plumbers, Gasfitters and Drainlayers Board.",
    description:
      "Landing page and ad campaign for Ask for Licensed, the Plumbers, Gasfitters and Drainlayers Board’s push to get New Zealanders to check a licence before work starts. I worked on it with Strategy Creative.",
    challenge:
      "Get people planning work at home to ask for a licence, and make it easy to check one on the public register.",
    shipped:
      "I led the Webflow build, the tracking and the domain setup, then worked on the awareness campaign across Google, YouTube and Meta. The page explains why a licence matters, links to the register and has a renovation checklist to download.",
    stack: ["Webflow", "Google Ads", "YouTube", "Meta Ads"],
    services: [websiteDesign, googleAds],
    liveUrl: "https://www.askforlicensed.co.nz/",
    image: {
      src: "/images/portfolio/ask-licensed.png",
      alt: "Ask for Licensed — “Don’t just take their word for it” headline beside a bedroom photo",
      width: 1200,
      height: 630,
    },
    cover: { src: "/images/portfolio/ask-licensed-cover.png", fit: "contain", background: "#ecdfff" },
    frame: "browser",
    caption: "Social preview image from askforlicensed.co.nz.",
    featured: true,
  }),
  project({
    slug: "made-of-gold",
    name: "Made of Gold",
    sector: "Ecommerce",
    summary: "A West Coast jewellery brand, built in Webflow and moved to Shopify.",
    description:
      "Website for Made of Gold, a jewellery brand from New Zealand’s West Coast selling gold, silver and pounamu pieces. I built the original site in Webflow and helped move it to Shopify in 2026.",
    challenge:
      "Give the brand a home online, then move it to a platform made for selling without losing the pages people already link to.",
    shipped:
      "The original Webflow site, then the move to Shopify, including redirects from the old Webflow addresses.",
    stack: ["Webflow", "Shopify"],
    services: [websiteDesign],
    liveUrl: "https://www.madeofgold.co.nz/",
    image: {
      src: "/images/portfolio/made-of-gold.jpg",
      alt: "Made of Gold — two gold rings with green stones on weathered wood",
      width: 1080,
      height: 1620,
    },
    cover: { position: "50% 56%" },
    frame: "photo",
    caption: "Product photography from the Made of Gold store.",
    featured: false,
  }),
  project({
    slug: "colouring-nest",
    name: "Colouring Nest",
    sector: "Publishing & ecommerce",
    summary: "My own platform: free printables, games and a shop.",
    description:
      "My own platform — free colouring pages, printables and games for kids and adults, from worksheets and mandalas to colour by number, solitaire and jigsaws.",
    challenge:
      "Make thousands of free pages easy to find for very different visitors — teachers, parents, care homes and grown-ups — with no sign-up needed.",
    shipped:
      "6,928 free pages to print, search across everything, paths for each audience, and a shop with printable packs such as a Christmas Pass.",
    stack: ["My own product", "Search", "Shop"],
    liveUrl: "https://colouringnest.com",
    image: {
      src: "/images/portfolio/colouring-nest.jpg",
      alt: "Colouring Nest home page — “Free coloring pages, printables and games” with a search box and paths for teachers, parents, care homes and grown-ups",
      width: 2400,
      height: 1500,
    },
    mobileImage: {
      src: "/images/portfolio/colouring-nest-mobile.jpg",
      alt: "Colouring Nest on a phone — the same home page with search and audience paths",
      width: 780,
      height: 1688,
    },
    // Real Colouring Nest pages laid out at the card's own ratio (1600 × 1312).
    cover: { src: "/images/portfolio/colouring-nest-cover.jpg" },
    frame: "browser",
    caption: "Screenshots of the colouringnest.com home page on desktop and mobile.",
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
