/**
 * /renders — done-for-you off-plan renders. All page copy lives here.
 *
 * Positioning (research doc, Dec 2026, and Karan's steer): developers and builders sell homes
 * before they're built, so listings lead with photoreal renders of the finished development.
 * Clients send what exists today (elevations, plans, site plans, photos of the empty section);
 * Google's image models make the drafts, and Karan checks every image against the drawings before
 * the client sees a watermarked preview. Clients pay online to unlock the full files.
 */
import renderExamplesData from "./render-examples.json"
import renderGalleryData from "./render-gallery.json"
import { v4Contact } from "./site"

export const rendersRoute = "/renders"
/**
 * The link emailed to a client. It sets the job's key as a private cookie and redirects to the
 * clean preview URL, so the key never shows up in analytics, logs or referrers.
 */
export const rendersPreviewHref = (id: string, key: string) => `/api/renders/open?job=${id}&k=${encodeURIComponent(key)}`
export const rendersPreviewPage = (id: string) => `${rendersRoute}/preview/${id}`

export const rendersHero = {
  eyebrow: "Off-plan renders for builders & developers",
  title: "Show buyers the finished development before it's built",
  lead: "Send the plans you have today. Get photoreal renders, each one checked against your drawings by a person before you see it.",
  cta: { label: "Upload your plans", href: "#upload" },
  secondary: { label: "See before & after", href: "#examples" },
  reassurance: ["Checked by a person, not just AI", "Watermarked previews before you pay", "Previews within 48 hours on weekdays"],
  word: "Off-plan",
}

export type RenderExample = {
  id: string
  title: string
  caption: string
  /** What the client sends. */
  before: { src: string; alt: string }
  /** The render. Left out until a real render exists; the pair then isn't shown. */
  after?: { src: string; alt: string }
  /** A second render for the hero's floating card (e.g. an angled view), when it differs from `after`. */
  heroAfter?: { src: string; alt: string }
  /** True when `before` is lined up with `after` pixel for pixel, so both fill the slider. */
  aligned?: boolean
  beforeLabel: string
  afterLabel: string
  /** Gemini brief that scripts/render-examples.mjs uses to make the `after` image. */
  brief?: string
  /** File that script writes, under public/. */
  output?: string
  /** Alt text the script gives the render once it exists. */
  afterAlt?: string
}

export const rendersExamples: {
  label: string
  title: string
  lead: string
  items: RenderExample[]
  note: string
  walkthrough?: { src: string; poster: string; title: string; caption: string }
} = {
  label: "Before & after",
  title: "What you have now, and what buyers will see",
  lead: "Off-plan homes sell on renders. Drag the handle to compare the drawings a builder already has with the images that go on the listing, the signboard and the brochure.",
  items: renderExamplesData as RenderExample[],
  note: "These examples use sample drawings, rendered with the same AI tools and checks as client work. Client work is added here only with the client's permission.",
  walkthrough: {
    src: "/v4/render-examples/walkthrough/walkthrough-1080.mp4",
    poster: "/v4/render-examples/walkthrough/walkthrough-1080-poster.webp",
    title: "Video walkthrough",
    caption: "A short walkthrough of the finished interior: kitchen, living and out to the deck. Builder plan and developer packs include one. Made with AI from a sample design.",
  },
}

/**
 * Interactive 3D: a trial add-on, shown on preview deployments only. The model is built from the same sample elevation as "Elevation to street
 * view"; its front windows and doors were measured against that drawing.
 */
export const rendersInteractive = {
  label: "Interactive 3D",
  title: "Turn the homes around before they're built",
  lead: "The elevation above, built as a 3D model. Buyers can turn it, move closer, and see it from the street, the air or the back gardens.",
  drawing: {
    src: "/v4/render-examples/example-elevation.svg",
    alt: "Architect's front elevation drawing of four two-storey gabled townhouses",
  },
  model: "/v4/render-examples/interactive/townhouses-v1.glb",
  modelAlt: "3D model of the four townhouses: light brick below, dark vertical cladding and four gabled roofs above. Drag to turn it.",
  open: "Build it in 3D",
  loading: "Loading the model",
  retry: "Try again",
  error: "The 3D model didn't load. Check your connection, then try again.",
  slider: {
    label: "From drawing to 3D",
    from: "Drawing",
    to: "3D",
    value: (percent: number) => (percent === 0 ? "Drawing" : percent === 100 ? "Finished 3D model" : `${percent}% built`),
  },
  views: [
    { value: "street", label: "Street" },
    { value: "aerial", label: "Aerial" },
    { value: "garden", label: "Gardens" },
  ],
  facts: [
    { title: "What you get", body: "A link to share, a version for your own website and a QR code for the signboard." },
    { title: "What to send", body: "Floor plans, elevations, a site plan and your colour schedule." },
    { title: "How it's checked", body: "Against your drawings, opening by opening. All 20 front windows and doors on this sample match the elevation." },
  ],
  note: "Made from sample drawings, not a client project. They don't show the back of the homes, so the back windows, fences, planting and cladding colour are assumed. An artist's impression, not for construction.",
  addOn: {
    title: "Add interactive 3D",
    body: "A 3D model buyers can turn around, added to a Builder plan or Developer campaign.",
    price: "Preview only: price to be set",
    link: { label: "Try the sample", href: "#interactive" },
  },
}

export type RenderGalleryType = "street" | "interior" | "aerial" | "floor-plan"

/** A gallery item: a sample drawing and, once it exists, its render (same name, .webp). */
export type RenderGalleryItem = {
  id: string
  type: RenderGalleryType
  title: string
  caption: string
  drawing: { src: string; alt: string }
  /** Set when the render file is in public/v4/render-examples/gallery/. */
  render?: { src: string; alt: string }
  renderAlt: string
}

export const rendersGallery = {
  label: "Gallery",
  title: "More examples to browse",
  lead: "Street views, interiors, aerials and 3D floor plans, each next to the drawing it came from.",
  note: "All made from sample drawings, with the same tools and checks as client work.",
  types: [
    { id: "street", label: "Street views" },
    { id: "interior", label: "Interiors" },
    { id: "aerial", label: "Aerials" },
    { id: "floor-plan", label: "3D floor plans" },
  ] as { id: RenderGalleryType; label: string }[],
  items: renderGalleryData as RenderGalleryItem[],
}

/** Examples with a render to compare. */
export const readyExamples = () => rendersExamples.items.filter((e) => e.after)

/** Examples still waiting for their render (scripts/render-examples.mjs makes them). */
export const pendingExamples = () => rendersExamples.items.filter((e) => !e.after)

export const rendersSteps = {
  label: "How it works",
  title: "Four steps, and you only do the first one",
  example: {
    src: "/v4/render-examples/how-it-works/send-get.webp",
    alt: "A pencil elevation drawing of a modern two-storey home on the left, an arrow, and on the right a photoreal render of the same home in concrete and timber with a double garage and planting",
    caption: "You send an elevation drawing, you get the finished home from the street. Made from a sample drawing.",
  },
  steps: [
    {
      title: "Send what you have",
      body: "Elevations, floor plans, a site plan, a photo or drone shot of the section, your colour schedule. PDF, DWG, IFC or SketchUp all work.",
    },
    {
      title: "AI drafts, I check",
      body: "Google's latest image model makes the drafts. I compare each one against your drawings: rooflines, windows, cladding and site layout.",
    },
    {
      title: "Preview online",
      body: "You get an email with a private link to watermarked previews. Ask for changes in plain words.",
    },
    {
      title: "Pay and download",
      body: "Pay by secure card link and the full-resolution files unlock, ready for listings, signboards, brochures and ads.",
    },
  ],
}

export const rendersReview = {
  label: "A person in the loop",
  title: "Buyers commit off the plan. The renders have to match it.",
  body: "Most AI render tools hand you the raw output and leave the fixing to you, and AI likes to move windows and change rooflines. Here, nothing reaches you until I've held it against your drawings. If something's off, I fix it or redo it, and you have one person to talk to the whole way through.",
  points: [
    "Checked against your elevations, plans and site layout",
    "Your cladding, colours and joinery, taken from your schedule",
    "Your files stay private and are never used to train AI",
  ],
  note: "I look at every render myself before it goes out. If it wouldn't help sell the home off the plan, you won't see it.",
}

export type RenderPack = {
  id: "single" | "builder" | "developer"
  name: string
  price: string
  priceNote?: string
  for: string
  includes: string[]
  featured?: boolean
  /** An example board of what the pack includes; a `-full.webp` copy sits beside it for the viewer. */
  image?: { src: string; alt: string }
}

export const rendersPacks: { label: string; title: string; lead: string; packs: RenderPack[]; footnote: string } = {
  label: "Packs",
  title: "Priced per project, not per prompt",
  lead: "A medium off-plan campaign usually needs 8–10 renders. Studios charge thousands for that; these packs cover it per project.",
  packs: [
    {
      id: "single",
      name: "Single home",
      price: "$1,190",
      for: "One home, sold off the plan",
      includes: ["Street-view hero render", "2 interiors and 1 outdoor view", "4K files, 2 rounds of changes", "Preview within 48 hours"],
      image: {
        src: "/v4/render-examples/packs/single-v2.webp",
        alt: "Example single home pack: a street view of a new brick and weatherboard home, with kitchen and living, main bedroom and outdoor renders and the elevation drawing they came from",
      },
    },
    {
      id: "builder",
      name: "Builder plan",
      price: "$2,490",
      for: "Townhouse blocks and repeat designs",
      includes: ["6–8 stills, street and interiors", "30–45 second walkthrough", "3D floor plan per house type", "Reuse on every build, 2 rounds of changes"],
      featured: true,
      image: {
        src: "/v4/render-examples/packs/builder-v2.webp",
        alt: "Example builder plan: day and dusk street views of a two-storey townhouse, a kitchen render, a 3D floor plan and a walkthrough frame",
      },
    },
    {
      id: "developer",
      name: "Developer campaign",
      price: "From $5,500",
      for: "Multi-unit developments",
      includes: ["10–15 stills including an aerial", "60 second walkthrough", "Your site photo or drone shot, built on", "3D floor plans, 2 rounds of changes"],
      image: {
        src: "/v4/render-examples/packs/developer-v2.webp",
        alt: "Example developer campaign: an aerial of a townhouse development on a suburban site, the empty section before the build, a dusk street view, a 3D floor plan and a walkthrough frame",
      },
    },
  ],
  footnote: "Extra stills $220 each once the pack exists.",
}

export const rendersUpload = {
  label: "Start a job",
  title: "Upload your plans",
  lead: "Drag in your drawings and any site photos, tell me which views you need, and I'll email you when the previews are ready.",
  accept: ".pdf,.png,.jpg,.jpeg,.webp,.heic,.dwg,.dxf,.ifc,.skp,.rvt,.zip",
  acceptLabel: "PDF, JPG, PNG, DWG, DXF, IFC, SketchUp, Revit or ZIP",
  maxFiles: 12,
  maxSizeMb: 100,
  notePlaceholder:
    "e.g. 4 townhouses in Addington, consent pending. Grey brick and black shiplap per the attached schedule. Need a street view, an aerial and the open-plan living.",
  privacy: "Your files are stored privately and only used for your job. They're never used to train AI.",
  /** Shown after "Send for previews": step 1 lasts as long as the real send, the rest tick through. */
  progress: {
    title: "Setting up your project",
    steps: ["Submitting your files", "Creating your custom dashboard", "Setting up email for Karan", "Creating workflows and sequences"],
    /** Milliseconds per step once the order has landed; step 1 shows for at least this long too. */
    stepMs: 1300,
  },
  success: {
    title: "You're all set. Your plans are with me.",
    body: "Your order went through and nothing else is needed from you right now. I'll email your private preview link, usually within 48 hours on weekdays.",
    next: [
      { title: "Check your inbox", body: "A confirmation email is on its way now, from Karan at Scalr." },
      { title: "I review your plans", body: "I check every drawing and make the drafts, then hold each one against your plans." },
      { title: "Your private preview", body: "You get a link to watermarked previews. Approve them or ask for changes." },
    ],
  },
}

export const rendersFaq = {
  label: "FAQ",
  title: "Questions builders ask",
  items: [
    {
      q: "Can't I just do this myself with an AI app?",
      a: "You can, and some people do. The catch is time: prompting, fixing windows that moved, matching your cladding and getting a walkthrough out of it. Here you send the files and get back images that match your drawings, checked by a person.",
    },
    {
      q: "What do I need to send?",
      a: "Whatever exists today: elevations, floor plans, sections and site plans as PDF or images, photos or drone shots of the empty section, and your colour and material schedule. CAD and BIM files (DWG, DXF, IFC, SketchUp, Revit) work too. If it's in something else, zip it up and send it anyway.",
    },
    {
      q: "How accurate are the renders to my drawings?",
      a: "I check each image before you see it: rooflines, openings, cladding and site layout. Like any off-plan render it's an artist's impression, so planting and styling are shown grown in, but the building itself should match your drawings.",
    },
    {
      q: "Can you put the development into a photo of the real site?",
      a: "Yes. Send a photo or drone shot of the section and I'll place the finished development into it, so buyers see it in its real street.",
    },
    {
      q: "How much do the renders cost?",
      a: "A Single home pack is $1,190 for a street view, two interiors and an outdoor view. The Builder plan is $2,490 for 6–8 stills, a walkthrough and a 3D floor plan per house type. Developer campaigns start at $5,500. Prices are in New Zealand dollars and include two rounds of changes.",
    },
    {
      q: "Do I pay before I see anything?",
      a: "For a Single home, no: you see watermarked previews first and pay only when you're happy, and the full files unlock straight away. Builder plan and Developer campaign take a 50% deposit once I've confirmed your brief, with the balance due when you approve the previews.",
    },
    {
      q: "Who owns the images?",
      a: "Once paid, you get a permanent licence to use them to market and sell that project: listings, signboards, brochures, ads and planning documents. Your drawings stay yours, and they're never used to train AI models. The render terms have the details.",
    },
    {
      q: "Do you work outside New Zealand?",
      a: "Yes. Everything happens online, so I can work with builders and developers in Australia and anywhere else in the world. Prices are in New Zealand dollars, and you pay online by card from wherever you're based.",
    },
  ],
}

export const rendersFinalCta = {
  title: "Selling off the plan? Let buyers see the finished thing.",
  body: "Send your plans and see watermarked previews before you pay anything. No account, no prompts, no call needed.",
  cta: { label: "Upload your plans", href: "#upload" },
  secondary: { label: "Email Karan", href: v4Contact.mailto },
}

export const rendersSeo = {
  title: "Off-plan renders for Australia & NZ developers | Scalr",
  description:
    "Photoreal street, aerial and interior renders for homes sold off the plan in Australia and NZ. Made from your plans, each one checked by a person.",
}
