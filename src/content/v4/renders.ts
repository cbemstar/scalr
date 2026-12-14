/**
 * /ai-renders — done-for-you AI architectural renders. All page copy lives here.
 *
 * Positioning (research doc, Dec 2026): builders and developers upload plans and files, Google's
 * image models make the drafts, and Karan checks every image against the plans before the client
 * sees a watermarked preview. Clients pay online to unlock the full files.
 */
import { v4Contact } from "./site"

export const rendersRoute = "/ai-renders"
export const rendersPreviewHref = (id: string, key: string) => `${rendersRoute}/preview/${id}?k=${encodeURIComponent(key)}`

export const rendersHero = {
  eyebrow: "AI renders for builders & developers",
  title: "Turn floor plans into renders buyers can picture themselves in",
  lead: "Drop in your plans, sketches or CAD files. I turn them into photoreal renders, a 3D view and a walkthrough, and check every image against your plans before you see it.",
  cta: { label: "Upload your plans", href: "#upload" },
  secondary: { label: "See examples", href: "#examples" },
  reassurance: ["Checked by a person, not just AI", "Watermarked previews before you pay", "First still free for NZ builders"],
  word: "Renders",
}

export const rendersExamples = {
  label: "Before & after",
  title: "From a flat plan to something people can feel",
  lead: "Drag the handle to compare. Every job starts from what you already have: a plan, an elevation, a site photo or a model export.",
  items: [
    {
      id: "plan-to-3d",
      title: "Floor plan to 3D model",
      caption: "A 2D plan becomes a furnished 3D view, built from the plan's own wall lengths.",
      before: { src: "/v4/renders/example-floor-plan.svg", alt: "2D floor plan of a three-bedroom single-level home, 14 by 10 metres" },
      after: { src: "/v4/renders/example-3d-model.svg", alt: "3D cut-away model of the same three-bedroom home, furnished, with deck and garden" },
      beforeLabel: "Your plan",
      afterLabel: "3D view",
    },
  ],
  /** Shown until the first photoreal pair is added (see docs/renders/SETUP.md). */
  note: "Photoreal exterior and interior examples are added here from real jobs, with the client's permission.",
}

export const rendersSteps = {
  label: "How it works",
  title: "Four steps, and you only do the first one",
  steps: [
    {
      title: "Drop in your files",
      body: "Floor plans, elevations, sketches, site photos, maps, PDF, DWG, IFC or SketchUp. Add a note about the look you want.",
    },
    {
      title: "AI drafts, I check",
      body: "Google's latest image model makes the drafts. I compare each one against your plans: windows, rooflines, room sizes.",
    },
    {
      title: "Preview online",
      body: "You get an email with a private link to watermarked previews. Ask for changes in plain words.",
    },
    {
      title: "Pay and download",
      body: "Pay by secure card link and the full-resolution files unlock. Use them on listings, signage and socials.",
    },
  ],
}

export const rendersReview = {
  label: "A person in the loop",
  title: "AI is fast. It also moves windows. That's why I check every image.",
  body: "Most AI render tools hand you the raw output and leave the fixing to you. Here, nothing reaches you until I've held it against your plans. If something's off, I fix it or redo it, and you have one person to talk to the whole way through.",
  points: [
    "Checked against your plan's walls, openings and rooflines",
    "Local look: NZ cladding, rooflines, light and landscaping",
    "Your files stay private and are never used to train AI",
  ],
  note: "I look at every render myself before it goes out. If it wouldn't sell the house, you won't see it.",
}

export type RenderPack = {
  id: "single" | "builder" | "developer"
  name: string
  price: string
  priceNote: string
  for: string
  includes: string[]
  featured?: boolean
}

export const rendersPacks: { label: string; title: string; lead: string; packs: RenderPack[]; footnote: string } = {
  label: "Packs",
  title: "Priced per project, not per prompt",
  lead: "Studio renders and walkthroughs often cost thousands. These packs cover what a typical project needs.",
  packs: [
    {
      id: "single",
      name: "Single home",
      price: "$690",
      priceNote: "+ GST",
      for: "One-off builds and renovations",
      includes: ["4 stills, exterior and interior", "4K files", "1 round of changes", "Preview within 48 hours"],
    },
    {
      id: "builder",
      name: "Builder plan",
      price: "$1,290",
      priceNote: "+ GST",
      for: "House designs you build again and again",
      includes: ["6–8 stills", "30–45 second walkthrough", "3D floor plan", "Reuse on every build of that plan"],
      featured: true,
    },
    {
      id: "developer",
      name: "Developer campaign",
      price: "From $3,500",
      priceNote: "+ GST",
      for: "Multi-unit and off-plan projects",
      includes: ["10–15 stills", "60 second walkthrough", "Aerial and site context", "3D model, 2 rounds of changes"],
    },
  ],
  footnote: "Extra stills $120 each once the pack exists. Your first still is free if you're a NZ builder or developer.",
}

export const rendersUpload = {
  label: "Start a job",
  title: "Upload your plans",
  lead: "Drag your files in, tell me what you're after, and I'll email you when the previews are ready.",
  accept: ".pdf,.png,.jpg,.jpeg,.webp,.heic,.dwg,.dxf,.ifc,.skp,.rvt,.zip",
  acceptLabel: "PDF, JPG, PNG, DWG, DXF, IFC, SketchUp, Revit or ZIP",
  maxFiles: 12,
  maxSizeMb: 100,
  notePlaceholder:
    "e.g. Single-level 3 bed in Rolleston. Dark weatherboard, timber soffits, late-afternoon light. Need 2 exteriors and the open-plan living.",
  privacy: "Your files are stored privately and only used for your job. They're never used to train AI.",
  success: {
    title: "Got it, thanks.",
    body: "Your files are in. I'll look them over and email you a private preview link, usually within 48 hours on weekdays.",
  },
}

export const rendersFaq = {
  label: "FAQ",
  title: "Questions builders ask",
  items: [
    {
      q: "Can't I just do this myself with an AI app?",
      a: "You can, and some people do. The catch is time: prompting, fixing windows that moved, matching your cladding and getting a walkthrough out of it. Here you send the files and get back images that match your plans, checked by a person.",
    },
    {
      q: "Which files can I send?",
      a: "Floor plans, elevations, sections and site plans as PDF or images, sketches, site photos, maps, and CAD or BIM files: DWG, DXF, IFC, SketchUp and Revit. If it's in something else, zip it up and send it anyway.",
    },
    {
      q: "How accurate are the renders to my plans?",
      a: "I check each image against your plan's walls, openings and rooflines before you see it. Renders are an artist's impression for marketing, so finishes and landscaping are styled, but the building itself should match your drawings.",
    },
    {
      q: "Do I pay before I see anything?",
      a: "No. You see watermarked previews first. You pay by a secure card link only when you're happy, and the full files unlock straight away.",
    },
    {
      q: "Who owns the images?",
      a: "Once paid, you can use them on listings, signage, brochures and socials for that project. Your plans stay yours, and they're never used to train AI models.",
    },
    {
      q: "Do you work outside Christchurch?",
      a: "Yes. Everything happens online, so I work with builders and developers across New Zealand and Australia.",
    },
  ],
}

export const rendersFinalCta = {
  title: "Got a plan sitting in a folder? Let's see it.",
  body: "Send one plan and get your first still free. No account, no prompts, no call needed.",
  cta: { label: "Upload your plans", href: "#upload" },
  secondary: { label: "Email Karan", href: v4Contact.mailto },
}

export const rendersSeo = {
  title: "AI architectural renders from floor plans, NZ | Scalr",
  description:
    "Done-for-you AI renders for NZ builders and developers. Upload floor plans or CAD files, get photoreal renders, a 3D view and a walkthrough, checked by a person before you pay.",
}
