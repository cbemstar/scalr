/**
 * /renders/cost — what 3D renders cost in Australia and New Zealand.
 *
 * Every outside price was read on the studio's own page on READ_ON and is listed in `costSources`.
 * They are published starting prices, not quotes. Re-read each source before changing a figure or
 * the date. Scalr's prices come from renders.ts and its terms from src/app/v4/renders/terms.
 * Fact-check: docs/seo/fact-checks/render-cost.md.
 */
import { rendersPacks } from "./renders"
import { v4Routes } from "./site"

export const costRoute = v4Routes.renderCost

export const READ_ON = "24 December 2026"
export const READ_ON_ISO = "2026-12-24"

export const costPage = {
  label: "Render prices",
  title: "What 3D renders cost in Australia and New Zealand",
  lead: "The five Australian studios I checked start at A$250 to A$1,200 for one outside view of a house. The three New Zealand ones start at NZ$149 to NZ$200. Scalr sells a set instead: four images of one home for NZ$1,190.",
  linkLabel: "What renders cost",
  linkBlurb: "Published prices from eight studios in Australia and NZ, next to Scalr's packs.",
  seo: {
    title: "3D render cost in Australia & NZ: published prices | Scalr",
    description:
      "What 3D renders cost in Australia and NZ: published starting prices for house, townhouse, interior and aerial views, 3D floor plans and walkthroughs.",
  },
}

/** Lowest and highest published starting price found for each item. */
export const costRanges: { item: string; note?: string; au: string; nz: string }[] = [
  { item: "One outside view of a house", note: "One New Zealand studio charges NZ$99 for container and other small homes, and another gives four angles for its NZ$200", au: "A$250 to A$1,200", nz: "NZ$149 to NZ$200" },
  { item: "One outside view of a townhouse block", au: "A$445 to A$1,500", nz: "NZ$199" },
  { item: "One inside view", note: "Kitchens and living rooms cost more than bedrooms at some studios", au: "A$250 to A$1,500", nz: "NZ$149 to NZ$200" },
  { item: "One view from the air", au: "A$795 to A$1,900", nz: "None published" },
  { item: "3D floor plan", note: "Two of the Australian studios price by level", au: "A$330 to A$600", nz: "NZ$120 to NZ$149" },
  { item: "Walkthrough video, about 60 seconds", note: "The New Zealand price doesn't give a length", au: "A$800 to A$6,500", nz: "NZ$700" },
]

export const costRangesIntro = {
  label: "Published prices",
  title: "What studios charge for each image",
  lead: `The lowest and highest starting prices I found on eight studios' own pages and profiles on ${READ_ON}. Most leave GST out, and a complex design costs more than the starting price.`,
  columns: ["What you're buying", "Australia, from", "New Zealand, from"] as const,
}

const pack = (id: "single" | "builder" | "developer") => rendersPacks.packs.find((p) => p.id === id)!

/** The per-still figure is the pack price divided by its number of stills, rounded to the dollar. */
export const costPacks = {
  label: "Scalr's prices",
  title: "One price for the set, checked against your drawings",
  lead: "Prices are in New Zealand dollars. Scalr isn't registered for GST, so none is added.",
  columns: ["Pack", "Price", "What's in it", "Works out to"] as const,
  rows: [
    { ...pack("single"), get: "4 stills: a street view, two interiors and an outdoor view", per: "About $298 a still" },
    { ...pack("builder"), get: "6 to 8 stills, a 30 to 45 second walkthrough and a 3D floor plan for each house type", per: "$311 to $415 a still, with the walkthrough and floor plans in the price" },
    { ...pack("developer"), get: "10 to 15 stills including an aerial, a 60 second walkthrough and 3D floor plans", per: "$367 to $550 a still at the starting price, with the walkthrough and floor plans in the price" },
  ],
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
  title: "Seven questions to ask any studio",
  columns: ["Ask", "Scalr's answer"] as const,
  rows: [
    { q: "Is the price per image or for the set?", a: "For the set. Extra stills are $220 each once the pack exists." },
    { q: "Is GST on top, and in which currency?", a: "No GST is added. Prices are in New Zealand dollars." },
    { q: "How many rounds of changes are included?", a: "Two for each image." },
    { q: "Who checks the image against the drawings?", a: "I do, before you see it: rooflines, openings, cladding and site layout." },
    { q: "When do I pay?", a: "Single home: after you approve watermarked previews. The other two packs take a 50% deposit, then the balance on approval." },
    { q: "Where can I use the images?", a: "Once you've paid, anywhere you market that project: listings, signboards, brochures, ads and planning documents." },
    { q: "What happens if my plans change halfway?", a: "New plans are new work, at $220 a still or as quoted first." },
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

export type CostSource = { name: string; place: string; url: string; prices: string }

export const costSources: CostSource[] = [
  {
    name: "3D Design Studios",
    place: "Australia",
    url: "https://3ddesignstudios.com.au/blog/3d-render-cost-australia/",
    prices: "Outside or inside view from A$250, 60 second walkthrough from A$800. Plus GST.",
  },
  {
    name: "Build 3D Render",
    place: "Australia",
    url: "https://build3drender.com.au/3d-rendering-cost",
    prices: "Outside view from A$445, inside from A$345, aerial from A$795, 3D floor plan from A$445 a level, 60 second animation from about A$3,900. Worked examples: A$1,580 for one unit type, A$2,715 for two. The page doesn't say whether GST is included.",
  },
  {
    name: "Australian House Design Group",
    place: "Australia",
    url: "https://www.australianhousedesigns.com.au/pages/professional-3d-rendering-services",
    prices: "A$330 for a render or a 3D floor plan, GST included.",
  },
  {
    name: "Cleanpix Graphics",
    place: "Australia",
    url: "https://www.cleanpix.com.au/",
    prices: "Bespoke house from A$1,200, volume builder façade from A$650, small multi-residential from A$1,500, interiors from A$1,200 to A$1,500, furnished single-storey 3D floor plan from A$600. Plus GST. Its guide is dated January 2026.",
  },
  {
    name: "Aurum Render",
    place: "Australia",
    url: "https://aurumrender.com.au/journal/3d-render-of-your-house/",
    prices: "Outside or inside view from A$1,000, view from the air from A$1,900, film from A$6,500 a finished minute. Plus GST.",
  },
  {
    name: "3D Model Perspectives",
    place: "New Zealand",
    url: "https://www.3dmp.co.nz/pricing.html",
    prices: "First outside view NZ$149, townhouse block NZ$199, first inside view NZ$149 to NZ$199, 3D floor plan NZ$149. Extra outside views from the same file NZ$99. Container and other small homes NZ$99. Plus GST.",
  },
  {
    name: "3DAV",
    place: "New Zealand",
    url: "https://archipro.co.nz/professional/3dav/info",
    prices: "Renders from NZ$200 depending on scale, or NZ$1,500 to NZ$2,500 plus GST for four images, by size of house.",
  },
  {
    name: "JMDesign",
    place: "New Zealand",
    url: "https://www.jmdesign.co.nz/prices",
    prices: "Artist's impressions $200 with four angles provided, 3D floor plan $120, interactive 3D walkthrough from $650, animated flythrough $700. GST included.",
  },
]
