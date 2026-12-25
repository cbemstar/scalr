/**
 * /renders/ai-accuracy — whether AI renders are accurate enough to sell homes off the plan.
 *
 * What Scalr checks is what renders.ts and the render terms already promise; don't add to it here
 * without Karan's word. Legal points are general information from the sources listed, read on
 * 24 December 2026, and the ACCC advertising page on 25 December. Fact-check: docs/seo/fact-checks/render-ai-accuracy.md.
 */
import { v4Routes } from "./site"

export const accuracyRoute = v4Routes.renderAccuracy

export const ACCURACY_UPDATED = "25 December 2026"
export const ACCURACY_UPDATED_ISO = "2026-12-25"

export const accuracyPage = {
  label: "AI and accuracy",
  title: "Are AI renders accurate enough to sell off the plan?",
  lead: "They can be, once a person has checked every image against the drawings. An unchecked AI render can show windows, rooflines or rooms that won't be built, and the business using it is responsible for that.",
  linkLabel: "AI renders and accuracy",
  linkBlurb: "What AI gets wrong, how each image is checked, and what the law expects.",
  seo: {
    title: "Are AI renders accurate enough for off-plan sales? | Scalr",
    description:
      "AI renders can sell homes off the plan if a person checks each one against the drawings. What AI gets wrong, what to check, and the rules in Australia and NZ.",
  },
}

export const accuracyChecks = {
  label: "The check",
  title: "What AI changes, and what I hold it against",
  lead: "I make drafts with Google's image model, then compare each one with your drawings before you see it.",
  columns: ["What AI likes to change", "What I check it against"] as const,
  rows: [
    { a: "Windows and doors that move, or appear from nowhere", b: "Your elevations" },
    { a: "Rooflines", b: "Your elevations and sections" },
    { a: "Cladding, colours and joinery", b: "Your colour and material schedule" },
    { a: "Walls and room layout in a 3D floor plan", b: "Your floor plan and its dimensions" },
    { a: "Where the homes and driveways sit", b: "Your site plan" },
  ],
  after:
    "If something is off, I fix it or redo it. Planting, furniture and styling are shown grown in and finished, so those are an artist's impression.",
}

export const accuracyRules = {
  label: "The rules",
  title: "Who answers for a render that's wrong",
  lead: "General information, not legal advice. Ask your lawyer about your own campaign.",
  items: [
    {
      title: "In Australia, the business that uses the image",
      body: "The ACCC says businesses are responsible for material they use that an AI tool generated, and should check AI output before using it in advertising.",
      source: { label: "ACCC, Artificial intelligence and consumer law", href: "https://www.accc.gov.au/business/artificial-intelligence-ai-and-consumer-law" },
    },
    {
      title: "In New Zealand, the same",
      body: "The Commerce Commission says the Fair Trading Act applies the same way whether something comes from a person or an AI tool. It lists AI images among the things that can mislead, and tells businesses to review AI content before publishing it.",
      source: { label: "Commerce Commission, AI and the Fair Trading Act", href: "https://www.comcom.govt.nz/business/your-obligations-as-a-business/ai-guidance-for-businesses/ai-and-the-fair-trading-act/" },
    },
    {
      title: "Say when AI made the picture",
      body: "The ACCC's advice on advertising tells businesses to clearly disclose where images have been digitally created or enhanced using AI. Put it in a line right under the image, big enough to read on a phone.",
      source: { label: "ACCC, False or misleading claims", href: "https://www.accc.gov.au/consumers/advertising-and-promotions/false-or-misleading-claims" },
    },
    {
      title: "\"Artist's impression\" doesn't fix a wrong picture",
      body: "In Ripani v Century Legend, a render marked \"Artist Impression\" showed a wide opening to a terrace that couldn't be built. The Federal Court found it misleading, and said those words didn't fix it. On appeal in 2022 the Full Court agreed the disclaimers in the contract didn't either, but ordered a new trial on whether the buyers had kept relying on the image. In 2024 the court found that they had.",
      source: { label: "Ripani v Century Legend Pty Ltd (No 4) [2024] FCA 1211", href: "https://www.judgments.fedcourt.gov.au/judgments/Judgments/fca/single/2024/2024fca1211" },
    },
    {
      title: "People tend to read a photoreal image as an accurate one",
      body: "A 2012 study in the International Journal of Architectural Computing found photorealistic images of designs were seen as more realistic and accurate than hand drawings, though not every photoreal style was believed. The more real it looks, the more the details matter.",
      source: { label: "Bates-Brkljac, 2012", href: "https://doi.org/10.1260/1478-0771.10.2.185" },
    },
  ],
}

export const accuracyList = {
  label: "Before you publish",
  title: "Check these on any render, from anyone",
  items: [
    "Count the windows and doors on each face, then count them on the elevation.",
    "Follow the roofline from end to end and compare it with the drawing.",
    "Match brick, cladding, roof and joinery colours to the schedule buyers will sign.",
    "Make sure any view, tree or neighbour in the picture is really there, or say it isn't.",
    "Label it as an artist's impression, and say AI was used, wherever buyers see it.",
    "Check it again when the drawings change.",
  ],
}

export const accuracyLimits = {
  label: "When to use something else",
  title: "Jobs an AI render isn't right for",
  items: [
    {
      title: "Evidence for a council or tribunal hearing",
      body: "Contested applications can need a verified view: a surveyed camera position and a documented method. Ask a studio that specialises in those.",
    },
    {
      title: "Building from",
      body: "A render isn't a plan and isn't to scale. Builders and engineers work from the drawings.",
    },
    {
      title: "A design that's still moving",
      body: "If the roof or the window layout may change next week, wait. New drawings mean new renders.",
    },
  ],
}

export const accuracyFaq = [
  {
    q: "Who checks the renders at Scalr?",
    a: "Karan, who runs Scalr, checks every image against your elevations, plans and site layout before you see it. You then review watermarked previews and can ask for two rounds of changes on each image.",
  },
  {
    q: "Which AI makes the images?",
    a: "Google's Gemini image model, through Google's paid service. Under its terms your files aren't used to train Google's models.",
  },
  {
    q: "What if I spot a mistake in a render?",
    a: "Mark it on the preview page in plain words. AI images can contain small errors, and fixing them is part of your included changes.",
  },
  {
    q: "Is an AI render cheaper than a traditional one?",
    a: "Not always. One New Zealand studio publishes NZ$149 plus GST for a single outside view of a house. Scalr's packs start at NZ$1,190 for four images of one home. The cost page lists what eight studios publish.",
  },
]
