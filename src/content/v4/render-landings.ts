/**
 * /renders/[slug] — focused landing pages for search and ad traffic. Each page reuses the main
 * /renders sections (examples, steps, packs, upload form, FAQ) and swaps the hero, the
 * "who it's for" points, the featured pack and a few page-specific questions.
 *
 * Keywords come from the traffic and SEO plan in the research doc (OpenSEO, Dec 2026). Keep each
 * page's copy distinct: these pages exist because each matches a different search, not to repeat
 * the main page.
 */
import { accuracyPage, accuracyRoute } from "./render-accuracy"
import { briefPage, briefRoute } from "./render-brief"
import { costPage, costRoute } from "./render-cost"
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
  /** Advice only this page gives, so each page answers its own search. */
  guide: { label: string; title: string; lead: string; columns: readonly [string, string]; rows: { name: string; body: string }[] }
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
      title: "Off-the-plan marketing renders, Australia & NZ | Scalr",
      description:
        "Street, aerial and interior renders and a walkthrough for townhouses and apartments selling off the plan in Australia and NZ, made from your drawings.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "Off-plan marketing renders",
      title: "Sell the development before the first slab is poured",
      lead: "Send your elevations and site plan. Get street, aerial and interior renders for the whole campaign, each one checked against your drawings.",
      word: "Pre-sales",
    },
    pairId: "townhouse-block-aerial",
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
    guide: {
      label: "The shot list",
      title: "Which renders a townhouse development needs",
      lead: "For a block of four to eight townhouses, start with a street view, an aerial, the kitchen and living of each layout and a 3D floor plan for each layout. Add the rest if the campaign needs it.",
      columns: ["Render", "What it answers for a buyer"],
      rows: [
        { name: "Street view", body: "What will it look like when I pull up? This is the main picture for the listing and the signboard." },
        { name: "Aerial", body: "Which one is mine, and where do I park?" },
        { name: "Kitchen and living", body: "Could I live here? Do one for each different layout, not one for each townhouse." },
        { name: "Main bedroom", body: "How could I set the room up?" },
        { name: "Courtyard or deck", body: "How could we use the space outside?" },
        { name: "3D floor plan", body: "How do the rooms connect? It helps buyers who can't read a plan." },
        { name: "Walkthrough video", body: "What is it like to move through? It suits ads and buyers who live elsewhere." },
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
      title: "House renders from your plans, Australia & NZ | Scalr",
      description:
        "Photoreal house renders for builders in Australia and NZ: a street view, interiors and a 3D floor plan from your elevations, checked against your drawings.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "House renders for builders",
      title: "Turn your house plans into renders that sell the build",
      lead: "Send the elevations and floor plan. Get a photoreal street view, interiors and a 3D floor plan in your cladding and colours.",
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
    guide: {
      label: "The set",
      title: "What to order for one house design",
      lead: "One exterior render sells the front of the house. A set sells the design. With the Builder plan, you can use it again on every build of the same plan.",
      columns: ["Render", "What it's for"],
      rows: [
        { name: "Front exterior, from the street", body: "The picture on your website, the listing and the site sign. Send the front elevation and the colour schedule." },
        { name: "A second façade or colour scheme", body: "The same house in another cladding, brick or roof colour, so buyers can compare. Extra stills are $220 each once the pack exists." },
        { name: "Kitchen and living", body: "The main inside view. Mark on the floor plan where you'd stand." },
        { name: "Main bedroom or ensuite", body: "Worth adding when the finishes are part of the price." },
        { name: "Back of the house and outdoor living", body: "Shows how the living room opens to the section." },
        { name: "3D floor plan", body: "The whole layout in one picture, furnished, for the brochure." },
      ],
    },
    featuredPack: "builder",
    faq: [
      {
        q: "I build the same plan many times. Do I pay each time?",
        a: "No. With the builder plan, the renders and 3D floor plan for a house type can be used on every build of that plan. If the cladding or colours change, extra stills are $220 each.",
      },
      {
        q: "Can you work from a hand sketch?",
        a: "Yes, as long as it shows the shape of the house and where the windows go. The more you send, like the floor plan, roof pitch and colours, the closer the first draft is.",
      },
    ],
  },
  {
    slug: "artist-impressions",
    linkLabel: "Artist's impressions",
    linkBlurb: "A picture of the finished home for the listing and signboard, before it's built.",
    seo: {
      title: "Artist's impressions of homes from your plans | Scalr",
      description:
        "Photoreal artist's impressions of homes and developments sold off the plan in Australia and NZ, made from your drawings and checked against them by a person.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "Artist's impressions",
      title: "An artist's impression checked against the drawings",
      lead: "Send your elevations, plus the floor plan and site plan if you have them. Get a photoreal picture of the finished home for the listing, the signboard and the brochure.",
      word: "Impression",
    },
    pairId: "elevation-to-street",
    points: {
      label: "Same thing, two names",
      title: "A picture of a home that isn't built yet",
      items: [
        "Some people say artist's impression, others say render",
        "Street, aerial, interior and outdoor views from the same drawings",
        "Photoreal, not watercolour or pencil",
        "Checked against your elevations and plans before you see it",
      ],
    },
    guide: {
      label: "What's an impression",
      title: "What should match the plans, and what can be styled",
      lead: "The label tells buyers the home isn't built. It doesn't excuse a picture that's wrong, so the building itself should match your drawings.",
      columns: ["In the picture", "How close it should be"],
      rows: [
        { name: "Rooflines, windows and doors", body: "The same as the elevations." },
        { name: "Brick, cladding and joinery", body: "The same as the schedule buyers will sign." },
        { name: "Rooms and walls", body: "The same as the floor plan." },
        { name: "Driveways and boundaries", body: "The same as the site plan." },
        { name: "Views and neighbours", body: "What's really there, going by your site photo. Leave out a view the home won't have." },
        { name: "Trees and lawn", body: "Shown grown in. That part is the impression." },
        { name: "Furniture and cars", body: "Styling. Say if they aren't part of the price." },
      ],
    },
    featuredPack: "single",
    faq: [
      {
        q: "Is an artist's impression the same as a 3D render?",
        a: "For a home sold off the plan, usually yes: both are a picture of the finished building made from the drawings. Some studios still draw them by hand or in watercolour. Mine are photoreal.",
      },
      {
        q: "Does the label protect me if the picture is wrong?",
        a: "Not on its own. In Ripani v Century Legend, the Federal Court of Australia found a render marked \"Artist Impression\" misleading because it showed an opening that couldn't be built as drawn. That finding stood through an appeal in 2022 and a second trial decided in 2024. My guide on AI renders and accuracy has the case and the rules. It's general information, not legal advice.",
      },
      {
        q: "What should I write under the image?",
        a: "Say it's an artist's impression, and that it was made with AI. The ACCC tells businesses to clearly disclose images created or enhanced with AI, and I use AI for the drafts.",
      },
      {
        q: "How much does an artist's impression cost?",
        a: "The Single home pack is $1,190 in New Zealand dollars for four images of one home. The guide on what renders cost lists what eight studios publish for a single image.",
      },
    ],
  },
  {
    slug: "interior-renders",
    linkLabel: "Interior renders",
    linkBlurb: "Kitchens, living rooms and bedrooms at eye level, from your floor plan and colour schedule.",
    seo: {
      title: "Interior renders from your floor plan, Australia & NZ | Scalr",
      description:
        "Photoreal 3D interior renders of kitchens, living rooms and bedrooms that aren't built yet, made from your floor plan and finishes, for Australia and NZ.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "Interior renders",
      title: "Show the kitchen before the walls are up",
      lead: "Send the floor plan and your finishes. Get eye-level renders of the rooms buyers ask about, checked against your drawings.",
      cta: { label: "Upload your floor plan", href: "#upload" },
      word: "Inside",
    },
    pairId: "bungalow-3d-floor-plan",
    points: {
      label: "From plan to room",
      title: "The rooms you're selling, before you can photograph them",
      items: [
        "New homes, townhouses and apartments sold off the plan",
        "Walls, doors and windows taken from your floor plan",
        "Benchtops, cabinets and floors from your colour schedule",
        "Furnished, so buyers can picture living there",
      ],
    },
    guide: {
      label: "What to send",
      title: "Getting an interior render right the first time",
      lead: "A floor plan is enough to start. These four things cut down the back and forth.",
      columns: ["Send", "Why it helps"],
      rows: [
        { name: "A mark on the plan", body: "Put a dot where you'd stand and an arrow for the way you'd look. That sets the view." },
        { name: "The finishes", body: "Benchtop, cabinets, splashback, floor and wall colour. A photo of each sample works if you have no schedule." },
        { name: "Ceiling height and window sizes", body: "Sections or elevations show these. Without them, the room can look taller or brighter than it will be." },
        { name: "Who it's for", body: "A first home and a downsizer's townhouse need different furniture. One line is enough." },
      ],
    },
    featuredPack: "single",
    faq: [
      {
        q: "Which rooms should I render first?",
        a: "The open-plan kitchen and living, then the main bedroom. The Single home pack includes two interiors along with a street view and an outdoor view.",
      },
      {
        q: "Can I change the furniture or colours?",
        a: "Yes. Furniture, materials, colours and lighting can all be adjusted within the two rounds of changes included for each image.",
      },
      {
        q: "Can I order interiors only?",
        a: "Yes. Pick 'Not sure yet' on the form and say which rooms you need, and I'll quote it before I start.",
      },
    ],
  },
  {
    slug: "3d-floor-plans",
    linkLabel: "3D floor plans",
    linkBlurb: "Furnished 3D floor plans from your PDF or CAD plans, one per house type.",
    seo: {
      title: "3D floor plans from your 2D plans, Australia & NZ | Scalr",
      description:
        "Furnished 3D floor plans made from your PDF or CAD plans and checked against your measurements, for listings, brochures and house types in Australia and NZ.",
    },
    hero: {
      ...rendersHero,
      eyebrow: "3D floor plans",
      title: "Turn flat floor plans into 3D plans buyers understand",
      lead: "Send a PDF or CAD floor plan. Get a furnished 3D plan for each house type, checked against your dimensions.",
      cta: { label: "Upload your floor plan", href: "#upload" },
      word: "3D plan",
    },
    pairId: "bach-3d-floor-plan",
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
    guide: {
      label: "Which plan",
      title: "2D plan, 3D floor plan or inside-out view",
      lead: "They all show the same rooms. Pick by who's looking and where they'll see it.",
      columns: ["Type", "Best for"],
      rows: [
        { name: "2D floor plan", body: "Buyers who want room sizes. Keep one on every listing, because a 3D plan doesn't replace dimensions." },
        { name: "3D floor plan", body: "Buyers who can't picture a flat plan. You look straight down on furnished rooms, with the walls and doors checked against your plan." },
        { name: "Inside-out view", body: "Brochures and social posts. The same home from above or at an angle with a see-through roof, more like a model than a plan." },
        { name: "Interior render", body: "One room at eye level, once someone already likes the layout." },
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

/** Guides that belong with the render pages; linked from every one of them. */
export const renderGuides = [
  { href: costRoute, label: costPage.linkLabel, blurb: costPage.linkBlurb },
  { href: briefRoute, label: briefPage.linkLabel, blurb: briefPage.linkBlurb },
  { href: accuracyRoute, label: accuracyPage.linkLabel, blurb: accuracyPage.linkBlurb },
]
