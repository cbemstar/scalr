/**
 * /ai-renders/[slug] — focused landing pages for search and ad traffic. Each page reuses the main
 * /ai-renders sections (examples, steps, packs, upload form, FAQ) and swaps the hero, the
 * "who it's for" points, the featured pack and a few page-specific questions.
 *
 * Keywords come from the traffic and SEO plan in the research doc (OpenSEO, Dec 2026). Keep each
 * page's copy distinct: these pages exist because each matches a different search, not to repeat
 * the main page.
 */
import { rendersHero, rendersRoute, type RenderPack } from "./renders"

export type RenderLanding = {
  slug: string
  /** Short name for links between the pages. */
  linkLabel: string
  linkBlurb: string
  seo: { title: string; description: string }
  hero: typeof rendersHero
  /** Example pair to show in the hero, when it has a render. */
  pairId: string
  points: { label: string; title: string; items: string[] }
  featuredPack: RenderPack["id"]
  /** Questions shown first, before the general ones. */
  faq: { q: string; a: string }[]
}

export const renderLandings: RenderLanding[] = [
  {
    slug: "off-plan-marketing",
    linkLabel: "Off-plan marketing renders",
    linkBlurb: "Street, aerial and interior renders plus a walkthrough for multi-unit developments.",
    seo: {
      title: "Off-plan marketing renders for NZ developers | Scalr",
      description:
        "Photoreal street, aerial and interior renders and a walkthrough for off-plan developments in NZ. Built from your elevations, site plan and drone shot, checked by a person before you pay.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "Off-plan marketing renders",
      title: "Sell the development before the first slab is poured",
      lead: "Send your elevations, site plan and a drone shot of the section. You get street, aerial and interior renders and a walkthrough for the listing, the signboard and the campaign, each one checked against your drawings before you see it.",
      word: "Pre-sales",
    },
    pairId: "site-to-aerial",
    points: {
      label: "Built for pre-sales",
      title: "One set of renders for the whole campaign",
      items: [
        "Townhouse and apartment developments selling off the plan",
        "Listing heroes, signboards, brochures and ads from the same set",
        "Your real site photo or drone shot, with the finished development placed in it",
        "A walkthrough buyers can watch on their phone",
      ],
    },
    featuredPack: "developer",
    faq: [
      {
        q: "How long does a full campaign take?",
        a: "Single stills usually come back within 48 hours on weekdays. For a full campaign, put your launch date in the notes and I'll confirm the timing before I start.",
      },
      {
        q: "Can I use the renders in ads and on listing sites?",
        a: "Yes. Once paid, you can use them on listings, signboards, brochures and paid ads for that development, on any site or platform.",
      },
    ],
  },
  {
    slug: "house-renders",
    linkLabel: "House renders for builders",
    linkBlurb: "A street view, interiors and a 3D floor plan for a new home or a repeat design.",
    seo: {
      title: "House renders for NZ builders, from your plans | Scalr",
      description:
        "Photoreal house renders from your elevations and floor plan: street view, interiors and a 3D floor plan for new builds and repeat designs, checked against your drawings before you pay.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "House renders for builders",
      title: "Turn your house plans into renders that sell the build",
      lead: "Send the elevations and floor plan for a new home or one of your standard designs. You get a photoreal street view, interiors and a 3D floor plan in your cladding and colours, checked against your drawings before you see them.",
      word: "New build",
    },
    pairId: "elevation-to-street",
    points: {
      label: "Made for builders",
      title: "Show-home quality, without the show home",
      items: [
        "Renders for designs that haven't been built yet",
        "Reuse one set on every build of the same plan",
        "Your cladding, roofing and joinery, taken from the colour schedule",
        "Ready for your website, listings and site signboards",
      ],
    },
    featuredPack: "builder",
    faq: [
      {
        q: "I build the same plan many times. Do I pay each time?",
        a: "No. With the builder plan, the renders and 3D floor plan for a house type can be used on every build of that plan. If the cladding or colours change, extra stills are $120 each.",
      },
      {
        q: "Can you work from a hand sketch?",
        a: "Yes, as long as it shows the shape of the house and where the windows go. The more you send, like the floor plan, roof pitch and colours, the closer the first draft is.",
      },
    ],
  },
  {
    slug: "3d-floor-plans",
    linkLabel: "3D floor plans",
    linkBlurb: "Furnished 3D floor plans from your PDF or CAD plans, one per house type.",
    seo: {
      title: "3D floor plans from your 2D plans, NZ | Scalr",
      description:
        "Furnished 3D floor plans made from your PDF or CAD floor plans, checked against your measurements. For off-plan listings, brochures and builders' house types across NZ.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "3D floor plans",
      title: "Turn flat floor plans into 3D plans buyers understand",
      lead: "Send a PDF or CAD floor plan and get a furnished 3D floor plan for each house type, checked against your dimensions. Buyers see how the rooms connect and where the light comes in, without reading a drawing.",
      cta: { label: "Upload your floor plan", href: "#upload" },
      word: "3D plan",
    },
    pairId: "plan-to-inside-out",
    points: {
      label: "From plan to 3D",
      title: "Every wall and opening from your plan",
      items: [
        "Rooms, walls, doors and windows taken from your drawing",
        "Furnished, so buyers can picture living there",
        "One per level for homes with more than one storey",
        "Included for each house type in the builder plan",
      ],
    },
    featuredPack: "builder",
    faq: [
      {
        q: "What file do I need for a 3D floor plan?",
        a: "A PDF or image of the floor plan with dimensions is enough. DWG or IFC files help with tricky layouts.",
      },
      {
        q: "Can I get just a 3D floor plan?",
        a: "Yes. Pick 'Not sure yet' on the form, say it's only the 3D floor plan, and I'll quote it before I start.",
      },
    ],
  },
]

export const renderLandingHref = (slug: string) => `${rendersRoute}/${slug}`

export const getRenderLanding = (slug: string) => renderLandings.find((l) => l.slug === slug)

export const renderLandingLinks = {
  label: "By project",
  title: "Renders for your kind of project",
}
