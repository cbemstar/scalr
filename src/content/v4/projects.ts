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
    summary: "A premium builder brand, shown without a bloated CMS.",
    description:
      "Showcase site for a home-building brand, co-developed while I was at Strategy Creative — clear layouts, strong visuals, and structure built to guide visitors toward enquiry.",
    challenge: "Present a premium builder brand online without a bloated CMS or generic template feel.",
    shipped: "Visual-first layouts and enquiry paths aligned with how people shortlist home builders.",
    stack: ["Webflow", "Brand showcase"],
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
      "The landing page in Webflow, from Strategy Creative’s design: a day in the city, walking times to local spots, the home types, show home hours and an enquiry form. Mike Greer Homes also uses it for its ads.",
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
    sector: "Trades & licensing",
    summary: "Trust earned before the phone call.",
    description:
      "Trust-led site for licensed trades — messaging and structure aimed at people comparing providers before they call.",
    challenge: "Earn trust before the phone call — licensing and credibility are the main filter.",
    shipped: "Credibility-first messaging and lead-focused layout for comparison-stage visitors.",
    stack: ["Webflow", "Lead generation"],
    services: [websiteDesign, tradieSites],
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
    summary: "Jewellery ecommerce that feels brand-led.",
    description:
      "Product-led ecommerce on Shopify — built to browse, compare, and buy without friction.",
    challenge: "Jewellery ecommerce that feels brand-led — not a one-size catalogue skin.",
    shipped: "Browse-and-buy flows on Shopify with imagery and structure tuned for products.",
    stack: ["Shopify", "Ecommerce"],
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
    cover: { src: "/images/portfolio/colouring-nest-cover.jpg", position: "50% 0%" },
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
