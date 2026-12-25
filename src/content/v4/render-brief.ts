/**
 * /renders/what-to-send — what to send for a render, with a brief builder.
 *
 * File list and formats come from renders.ts, and the limits from `rendersUpload` and the render
 * terms. Don't promise more here than those do. Fact-check:
 * docs/seo/fact-checks/render-what-to-send.md.
 */
import { rendersUpload } from "./renders"
import { v4Routes } from "./site"

export const briefRoute = v4Routes.renderBrief

export const BRIEF_UPDATED = "25 December 2026"
export const BRIEF_UPDATED_ISO = "2026-12-25"

export const briefPage = {
  label: "What to send",
  title: "What to send for a render of a home that isn't built",
  lead: "Your elevations, a floor plan, a site plan and your colours. If all you have is a PDF from the architect, that's enough to start the conversation.",
  linkLabel: "What to send for a render",
  linkBlurb: "The files each view needs, and a brief you can copy.",
  seo: {
    title: "What to send for a 3D render: files and brief | Scalr",
    description:
      "Which drawings a 3D render needs for a street view, aerial, interior or 3D floor plan, what gets guessed without them, and a brief you can build and copy.",
  },
}

export type BriefFileId = "front" | "elevations" | "floor" | "site" | "sections" | "colours" | "photo"

/** `sets` finishes "It settles…" in the table; `without` is what gets guessed. */
export const briefFiles: { id: BriefFileId; name: string; sets: string; without: string }[] = [
  { id: "front", name: "Front elevation", sets: "The roofline, windows, doors and cladding on the street side.", without: "The front of the home is a guess." },
  { id: "elevations", name: "Side and rear elevations", sets: "The sides and back, which an aerial or an outdoor view shows.", without: "Those sides are a guess." },
  { id: "floor", name: "Floor plan", sets: "Where the rooms, walls, doors and windows go.", without: "There's nothing to build an interior or a 3D floor plan from." },
  { id: "site", name: "Site plan", sets: "Where the home, driveway and boundaries sit.", without: "The space around the home is a guess." },
  { id: "sections", name: "Sections", sets: "Ceiling heights, and the roof pitch if the elevations don't give it.", without: "A room can look taller or lower than it will be." },
  { id: "colours", name: "Colour and material schedule", sets: "Brick, cladding, roof, joinery and the finishes inside.", without: "The colours are a guess. A photo of each sample works too." },
  { id: "photo", name: "Photo or drone shot of the site", sets: "The real street, so the finished home can be placed in it.", without: "The setting is made up." },
]

export type BriefView = { id: string; name: string; needs: BriefFileId[]; helps: BriefFileId[] }

/** `needs` is what the view is drawn from; `helps` is what would otherwise be guessed. */
export const briefViews: BriefView[] = [
  { id: "street", name: "Street view", needs: ["front"], helps: ["colours", "elevations", "site", "photo"] },
  { id: "aerial", name: "Aerial", needs: ["site", "front", "elevations"], helps: ["colours", "sections", "photo"] },
  { id: "interior", name: "Interior", needs: ["floor"], helps: ["colours", "front", "elevations", "sections"] },
  { id: "outdoor", name: "Deck or courtyard", needs: ["floor", "elevations"], helps: ["colours", "site"] },
  { id: "plan3d", name: "3D floor plan", needs: ["floor"], helps: ["colours"] },
  { id: "walkthrough", name: "Walkthrough video", needs: ["floor"], helps: ["colours", "front", "elevations", "sections"] },
]

export const briefUses = ["Listing", "Signboard", "Brochure", "Website", "Ads"]

export const briefBuilder = {
  label: "Build your brief",
  title: "Pick your views, tick what you have",
  lead: "It shows what each view still needs, then writes the brief for you. It stays in your browser until you send the form.",
  views: "Which views do you want?",
  files: "What do you have already?",
  uses: "Where will you use them?",
  notes: "Anything else?",
  notesPlaceholder: "e.g. 4 townhouses, launch in March. The kitchen colours may still change.",
  panel: "Your brief",
  empty: "Pick a view to start.",
  use: "Take it to the upload form",
  copy: "Copy the brief",
  copied: "Copied",
  copyFailed: "Couldn't copy. Select the text instead.",
}

export const briefTable = {
  label: "The files",
  title: "What each drawing settles",
  lead: "A render fills every gap with something. The more you send, the less of it is made up.",
  columns: ["Send", "What it settles", "Without it"] as const,
}

export const briefMistakes = {
  label: "Before you send",
  title: "Five things to sort out first",
  items: [
    { title: "Two versions of the drawings", body: "Send the current set only. If an older one is still around, say which revision to use." },
    { title: "A colour schedule that says TBC", body: "Name what's decided and say what isn't. A photo of a sample is better than a colour name." },
    { title: "No viewpoint for interiors", body: "Put a dot on the floor plan where you'd stand and an arrow for the way you'd look." },
    { title: "Not saying where it will be used", body: "A signboard and a phone listing crop differently. Say which one matters most." },
    { title: "Drawings you can't share", body: "The render terms ask you to confirm that you own the drawings, or have permission to use them, including from the architect or designer." },
  ],
}

export const briefFaq = [
  {
    q: "Do I need CAD files?",
    a: "No. PDFs or clear images are fine. DWG, DXF, IFC, SketchUp and Revit files work too, and help with tricky layouts.",
  },
  {
    q: "Can you work from a hand sketch?",
    a: "Yes, as long as it shows the shape of the home and where the windows go. The more you send, the closer the first draft is.",
  },
  {
    q: "What if the colours aren't decided?",
    a: "Say which parts may change. Colours can be adjusted within the two rounds of changes for each image, and a second colour scheme is an extra still at NZ$220 once the pack exists.",
  },
  {
    q: "How big can the files be?",
    a: `Up to ${rendersUpload.maxFiles} files of ${rendersUpload.maxSizeMb} MB each through the upload form. If you have more, put them in a ZIP of up to ${rendersUpload.maxSizeMb} MB.`,
  },
  {
    q: "What happens to my drawings?",
    a: "They're stored privately, used only for your job and never used to train AI. After your order is complete they're kept in our private archive, and deleted whenever you ask.",
  },
]

/** Where the brief waits, in this browser tab only, until the upload form picks it up. */
export const BRIEF_STORAGE_KEY = "scalr_render_brief"
