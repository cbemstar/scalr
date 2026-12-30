/**
 * /renders/cost — what 3D renders cost in Australia and New Zealand.
 *
 * Every outside price was read on the studio's own page on READ_ON and is listed in `costSources`.
 * They are published starting prices, not quotes. Re-read each source before changing a figure or
 * the date. Scalr's prices come from renders.ts and its terms from src/app/v4/renders/terms.
 * Fact-check: docs/seo/fact-checks/render-cost.md.
 */
import type { RenderPack } from "./renders"
import { v4Routes } from "./site"

export const costRoute = v4Routes.renderCost

export const READ_ON = "24 December 2026"
export const READ_ON_ISO = "2026-12-24"

export const costPage = {
  label: "Render prices",
  title: "What 3D renders cost in Australia and New Zealand",
  lead: "One outside view of a house starts at A$250 to A$1,200 in Australia and NZ$149 to NZ$200 in New Zealand, going by eight studios' own prices.",
  linkLabel: "What renders cost",
  linkBlurb: "Published prices from eight studios in Australia and NZ, next to Scalr's packs.",
  seo: {
    title: "3D render cost in Australia & NZ: published prices | Scalr",
    description:
      "What 3D renders cost in Australia and NZ: published starting prices for house, townhouse, interior and aerial views, 3D floor plans and walkthroughs.",
  },
}

/**
 * The hero's price scale. Each number is one studio's starting price for one outside view of a
 * house, from `costSources` below. Both countries share the scale in their own dollars, unconverted.
 */
export const costHeroChart: {
  title: string
  note: string
  max: number
  ticks: number[]
  rows: { name: string; detail: string; range: string; prices: number[]; own?: boolean }[]
} = {
  title: "One outside view of a house",
  note: "Each dot is one studio's starting price, in its own country's dollars.",
  max: 1200,
  ticks: [0, 400, 800, 1200],
  rows: [
    { name: "Australia", detail: "5 studios", range: "A$250 to $1,200", prices: [250, 330, 445, 1000, 1200] },
    { name: "New Zealand", detail: "3 studios", range: "NZ$149 to $200", prices: [149, 200, 200] },
    // NZ$1,190 divided by the four stills in the Single home pack.
    { name: "Scalr", detail: "per image, sold as a set of four", range: "NZ$298", prices: [298], own: true },
  ],
}

/** Lowest and highest published starting price found for each item. Null when no studio publishes one. */
export const costRanges: { item: string; note?: string; au: string | null; nz: string | null }[] = [
  { item: "Outside view, house", au: "A$250 to $1,200", nz: "NZ$149 to $200" },
  { item: "Outside view, townhouse block", au: "A$445 to $1,500", nz: "NZ$199" },
  { item: "Inside view", note: "Kitchens and living rooms can cost more than bedrooms", au: "A$250 to $1,500", nz: "NZ$149 to $200" },
  { item: "View from the air", au: "A$795 to $1,900", nz: null },
  { item: "3D floor plan", note: "Two Australian studios price by level", au: "A$330 to $600", nz: "NZ$120 to $149" },
  { item: "Walkthrough video", note: "About 60 seconds. The NZ price gives no length", au: "A$800 to $6,500", nz: "NZ$700" },
]

export const costRangesIntro = {
  label: "Published prices",
  title: "What studios charge for each image",
  lead: `The lowest and highest starting prices on eight studios' own pages and profiles, read on ${READ_ON}.`,
  columns: ["For one", "Australia", "New Zealand"] as const,
  foot: "These are starting prices, not quotes. Most leave GST out, and a complex design costs more. One New Zealand studio charges NZ$99 for container and other small homes, and another gives four angles for its NZ$200.",
}

/** The per-still figure is the pack price divided by its number of stills, rounded to the dollar. */
export const costPacks: { label: string; title: string; lead: string; perStill: Record<RenderPack["id"], string> } = {
  label: "Scalr's prices",
  title: "One price for the set, checked against your drawings",
  lead: "Prices are in New Zealand dollars. Scalr isn't registered for GST, so none is added.",
  perStill: {
    single: "About NZ$298 a still",
    builder: "NZ$311 to $415 a still, with the walkthrough and floor plans in the price",
    developer: "NZ$367 to $550 a still at the starting price, with the walkthrough and floor plans in the price",
  },
}

export const costDrivers = {
  label: "Why quotes differ",
  title: "What pushes the price up or down",
  items: [
    {
      title: "How many different designs there are",
      body: "Six identical townhouses are one design seen from different spots. Six different ones are close to six jobs. One Australian studio's own example goes from A$1,580 for one unit type to A$2,715 for two.",
    },
    {
      title: "Views from the air, and video",
      body: "Both show much more than a street view does, and every studio here that prices them charges more for them. Order them when the layout of the site is part of what you're selling.",
    },
    {
      title: "What you can send",
      body: "Elevations, floor plans, a site plan and a colour schedule are enough to quote and start. Gaps turn into questions, or into guesses that need redoing.",
    },
    {
      title: "Changes after the drawings change",
      body: "Moving the camera or swapping a brick is usually a round of changes. A new roofline or a different window layout is usually new work. Ask where the line is before you start.",
    },
    {
      title: "One image or a campaign",
      body: "If you need a single picture of a simple house, a studio that charges per image can cost less than any set, mine included. A set earns its price when the same home needs a street view, interiors and a floor plan that all match.",
    },
  ],
}

export const costQuestions = {
  label: "Before you compare",
  title: "Seven questions to ask any studio, and Scalr's answers",
  rows: [
    { title: "Is the price per image or for the set?", body: "For the set. Extra stills are NZ$220 each once the pack exists." },
    { title: "Is GST on top, and in which currency?", body: "No GST is added. Prices are in New Zealand dollars." },
    { title: "How many rounds of changes are included?", body: "Two for each image." },
    { title: "Who checks the image against the drawings?", body: "I do, before you see it: rooflines, openings, cladding and site layout." },
    { title: "When do I pay?", body: "Single home: after you approve watermarked previews. The other two packs take a 50% deposit, then the balance on approval." },
    { title: "Where can I use the images?", body: "Once you've paid, anywhere you market that project: listings, signboards, brochures, ads and planning documents." },
    { title: "What happens if my plans change halfway?", body: "New plans are new work, at NZ$220 a still or as quoted first." },
  ],
}

export const costFaq = [
  {
    q: "How much should I budget for renders of six townhouses?",
    a: "If all six share one design, the Builder plan at NZ$2,490 covers 6 to 8 stills, a walkthrough and a 3D floor plan for each house type. An aerial and your own site photo built on are part of the Developer campaign, which starts at NZ$5,500 for 10 to 15 stills.",
  },
  {
    q: "How much does one house render cost?",
    a: `At the eight studios I checked on ${READ_ON}, starting prices ran from A$250 to A$1,200 in Australia and NZ$149 to NZ$200 in New Zealand for one outside view, mostly before GST. Scalr's smallest pack is four images of one home for NZ$1,190.`,
  },
  {
    q: "Can I pay in Australian dollars?",
    a: "Prices and payments are in New Zealand dollars. You pay online by card from Australia or anywhere else, and your bank or card provider converts it at its own rate and may add a fee.",
  },
  {
    q: "How current are these prices?",
    a: `I read each studio's page on ${READ_ON}. They are starting prices the studios publish themselves, so check the page linked below before you budget on one.`,
  },
]

export const sourcesIntro = {
  label: "Sources",
  title: "Each studio's own prices",
  lead: `Read on ${READ_ON}. The price on each row is where one outside view of a house starts. Open a studio to see the rest. They set their own prices and can change them at any time.`,
}

export type CostSource = {
  name: string
  place: string
  url: string
  /** Its starting price for one outside view of a house, shown while the row is closed. */
  from: string
  prices: [item: string, price: string][]
  note: string
}

export const costSources: CostSource[] = [
  {
    name: "3D Design Studios",
    place: "Australia",
    url: "https://3ddesignstudios.com.au/blog/3d-render-cost-australia/",
    from: "A$250",
    prices: [
      ["Outside or inside view", "from A$250"],
      ["60 second walkthrough", "from A$800"],
    ],
    note: "Plus GST.",
  },
  {
    name: "Build 3D Render",
    place: "Australia",
    url: "https://build3drender.com.au/3d-rendering-cost",
    from: "A$445",
    prices: [
      ["Outside view", "from A$445"],
      ["Inside view", "from A$345"],
      ["Aerial", "from A$795"],
      ["3D floor plan, a level", "from A$445"],
      ["60 second animation", "about A$3,900"],
      ["Worked example, one unit type", "A$1,580"],
      ["Worked example, two unit types", "A$2,715"],
    ],
    note: "The page doesn't say whether GST is included.",
  },
  {
    name: "Australian House Design Group",
    place: "Australia",
    url: "https://www.australianhousedesigns.com.au/pages/professional-3d-rendering-services",
    from: "A$330",
    prices: [["Render or 3D floor plan", "A$330"]],
    note: "GST included.",
  },
  {
    name: "Cleanpix Graphics",
    place: "Australia",
    url: "https://www.cleanpix.com.au/",
    from: "A$1,200",
    prices: [
      ["Bespoke house", "from A$1,200"],
      ["Volume builder façade", "from A$650"],
      ["Small multi-residential", "from A$1,500"],
      ["Inside view", "from A$1,200 to A$1,500"],
      ["Furnished single-storey 3D floor plan", "from A$600"],
    ],
    note: "Plus GST. Its guide is dated January 2026.",
  },
  {
    name: "Aurum Render",
    place: "Australia",
    url: "https://aurumrender.com.au/journal/3d-render-of-your-house/",
    from: "A$1,000",
    prices: [
      ["Outside or inside view", "from A$1,000"],
      ["View from the air", "from A$1,900"],
      ["Film, a finished minute", "from A$6,500"],
    ],
    note: "Plus GST.",
  },
  {
    name: "3D Model Perspectives",
    place: "New Zealand",
    url: "https://www.3dmp.co.nz/pricing.html",
    from: "NZ$149",
    prices: [
      ["First outside view", "NZ$149"],
      ["Extra outside view, same file", "NZ$99"],
      ["Container and other small homes", "NZ$99"],
      ["Townhouse block", "NZ$199"],
      ["First inside view", "NZ$149 to NZ$199"],
      ["3D floor plan", "NZ$149"],
    ],
    note: "Plus GST.",
  },
  {
    name: "3DAV",
    place: "New Zealand",
    url: "https://archipro.co.nz/professional/3dav/info",
    from: "NZ$200",
    prices: [
      ["Render, depending on scale", "from NZ$200"],
      ["Four images, by size of house", "NZ$1,500 to NZ$2,500"],
    ],
    note: "The four-image price is plus GST.",
  },
  {
    name: "JMDesign",
    place: "New Zealand",
    url: "https://www.jmdesign.co.nz/prices",
    from: "NZ$200",
    prices: [
      ["Artist's impression, four angles provided", "NZ$200"],
      ["3D floor plan", "NZ$120"],
      ["Interactive 3D walkthrough", "from NZ$650"],
      ["Animated flythrough", "NZ$700"],
    ],
    note: "GST included.",
  },
]
