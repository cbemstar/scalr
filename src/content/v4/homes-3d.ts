/**
 * The sample homes in the interactive 3D viewer, and everything a buyer can change on them.
 *
 * Each home has one to three scenes: the outside on its street, the inside with the roof off, and a
 * walk through the rooms. A scene's model (public/v4/render-examples/interactive/*.sc3d) names the
 * material on each surface and the choice each optional piece belongs to. `parts` maps those
 * materials to the finishes on offer; `options` lists the choices that swap pieces in and out. A new
 * client home is its model files plus one entry here and its camera views in
 * src/components/v4/renders/interactive-3d/setup.ts.
 *
 * Every home here is a sample design, not a client project. Finish names are generic on purpose: a
 * client's version uses their own supplier's names.
 */

/** What the builder charges for a choice. The sample splits are made up to show how it works. */
export type Tier = "included" | "upgrade"

export type Finish = {
  id: string
  label: string
  /** Colour of the swatch dot. */
  swatch: string
  tier: Tier
  /** Surface picture in the model folder, without .webp. */
  map?: string
  /** Colour the surface is tinted with; on its own it is the whole colour. */
  color?: string
}

export type SceneId = "outside" | "open" | "inside"

export type Part = {
  id: string
  label: string
  /** Materials in the model that take this finish. */
  mats: string[]
  /** Square metres on the model, where the figure means something. */
  area?: number
  /** The scenes this part shows in. Left out, it shows in all of them. */
  on?: SceneId[]
  finishes: Finish[]
}

export type HomeOption = {
  id: string
  label: string
  on?: SceneId[]
  choices: { id: string; label: string; tier: Tier; note?: string }[]
}

/** A ready-made scheme. Anything it leaves out goes back to the first finish. */
export type Look = { id: string; label: string; finishes: Record<string, string> }

export type HomeScene = {
  id: SceneId
  label: string
  /** Model file in the model folder, without its ending. */
  model: string
  modelAlt: string
  views: { value: string; label: string }[]
}

export type HomeId = "home" | "family" | "townhouses" | "duplex" | "small" | "apartments"

export type HomeDesign = {
  id: HomeId
  label: string
  /** One line on what it is, for the home picker. */
  summary: string
  madeFrom: string
  /** A still of the model, for the picker and the pages that link here. */
  poster: string
  drawing: { src: string; alt: string }
  scenes: HomeScene[]
  parts: Part[]
  options: HomeOption[]
  looks: Look[]
  facts: string[]
  note: string
}

const BLACK = "#2b2c2d"
const WHITE = "#efede7"

export const homes3dBase = "/v4/render-examples/interactive"

// ─── Finishes shared by every home's outside ────────────────

const EXTERIOR: Record<string, { label: string; mats: string[]; finishes: Finish[] }> = {
  brick: {
    label: "Brick",
    mats: ["brick"],
    finishes: [
      { id: "grey", label: "Grey blend", swatch: "#bdb6ae", tier: "included", map: "brick" },
      { id: "red", label: "Red clay", swatch: "#9e5743", tier: "included", map: "brick-red" },
      { id: "white", label: "Bagged white", swatch: "#e0dcd3", tier: "upgrade", map: "brick-white" },
      { id: "charcoal", label: "Charcoal", swatch: "#514f50", tier: "upgrade", map: "brick-charcoal" },
    ],
  },
  cladding: {
    label: "Cladding",
    mats: ["clad"],
    finishes: [
      { id: "dark", label: "Dark stained boards", swatch: "#403c37", tier: "included", map: "clad" },
      { id: "white", label: "White weatherboard", swatch: "#e8e6df", tier: "included", map: "clad-white" },
      { id: "sage", label: "Sage weatherboard", swatch: "#869280", tier: "included", map: "clad-sage" },
      { id: "cedar", label: "Natural cedar", swatch: "#a77a55", tier: "upgrade", map: "clad-cedar", color: "#e4dbd2" },
      { id: "black", label: "Wide black panel", swatch: "#2c2b2a", tier: "upgrade", map: "clad-black" },
    ],
  },
  roof: {
    label: "Roof",
    mats: ["roof"],
    finishes: [
      { id: "slate", label: "Slate grey", swatch: "#4a4e50", tier: "included", color: "#4a4e50" },
      { id: "black", label: "Black", swatch: "#2a2b2d", tier: "included", color: "#2a2b2d" },
      { id: "light", label: "Light grey", swatch: "#a5a7a4", tier: "included", color: "#a5a7a4" },
      { id: "green", label: "Forest green", swatch: "#3f4d41", tier: "included", color: "#3f4d41" },
      { id: "rust", label: "Barn red", swatch: "#6e3a31", tier: "included", color: "#6e3a31" },
    ],
  },
  joinery: {
    label: "Window frames",
    mats: ["joinery"],
    finishes: [
      { id: "black", label: "Black", swatch: BLACK, tier: "included", color: BLACK },
      { id: "white", label: "White", swatch: WHITE, tier: "included", color: WHITE },
      { id: "silver", label: "Silver", swatch: "#a9acad", tier: "included", color: "#a9acad" },
      { id: "bronze", label: "Bronze", swatch: "#5b4a3b", tier: "upgrade", color: "#5b4a3b" },
    ],
  },
  garage: {
    label: "Garage door",
    mats: ["garage"],
    finishes: [
      { id: "charcoal", label: "Charcoal", swatch: "#393a3a", tier: "included", color: "#393a3a" },
      { id: "white", label: "White", swatch: "#e2e0d9", tier: "included", color: "#e2e0d9" },
      { id: "sage", label: "Sage", swatch: "#7d8a77", tier: "included", color: "#7d8a77" },
      { id: "cedar", label: "Cedar", swatch: "#a77a55", tier: "upgrade", map: "clad-cedar", color: "#e4dbd2" },
    ],
  },
  door: {
    label: "Front door",
    mats: ["door"],
    finishes: [
      { id: "dark", label: "Dark timber", swatch: "#4a4743", tier: "included", map: "door", color: "#4f4a45" },
      { id: "natural", label: "Natural timber", swatch: "#c4a57c", tier: "included", map: "door", color: "#dcc3a0" },
      { id: "red", label: "Red", swatch: "#a03a33", tier: "included", map: "door", color: "#b43f38" },
      { id: "sage", label: "Sage", swatch: "#76907a", tier: "included", map: "door", color: "#85a48c" },
      { id: "navy", label: "Navy", swatch: "#33435c", tier: "included", map: "door", color: "#3a4c6c" },
    ],
  },
  trim: {
    label: "Gutters and trim",
    mats: ["trim"],
    finishes: [
      { id: "black", label: "Black", swatch: BLACK, tier: "included", color: BLACK },
      { id: "white", label: "White", swatch: WHITE, tier: "included", color: WHITE },
      { id: "grey", label: "Mid grey", swatch: "#7f8385", tier: "included", color: "#7f8385" },
    ],
  },
  drive: {
    label: "Driveway",
    mats: ["drive"],
    finishes: [
      { id: "aggregate", label: "Exposed aggregate", swatch: "#96908a", tier: "included", map: "aggregate" },
      { id: "concrete", label: "Plain concrete", swatch: "#b0ada7", tier: "included", map: "concrete" },
      { id: "cobble", label: "Cobblestones", swatch: "#827d76", tier: "upgrade", map: "cobble" },
    ],
  },
  fence: {
    label: "Fences",
    mats: ["fence"],
    finishes: [
      { id: "dark", label: "Dark stain", swatch: "#524b42", tier: "included", map: "fence" },
      { id: "natural", label: "Natural timber", swatch: "#b49a78", tier: "included", map: "door", color: "#c8b08e" },
      { id: "black", label: "Black", swatch: "#2d2b29", tier: "upgrade", map: "fence", color: "#7a7a7a" },
    ],
  },
}

/**
 * The outside parts of one home: which it has, the finish each starts with (always included in the
 * price) and the area measured on its model.
 */
function exterior(start: Record<string, string>, areas: Record<string, number>, on?: SceneId[]): Part[] {
  return Object.entries(start).map(([id, first]) => {
    const { label, mats, finishes } = EXTERIOR[id]
    const chosen = finishes.filter((f) => f.id === first).map((f): Finish => ({ ...f, tier: "included" }))
    return { id, label, mats, area: areas[id], on, finishes: [...chosen, ...finishes.filter((f) => f.id !== first)] }
  })
}

const OUTSIDE_OPTIONS = {
  outside: {
    id: "outside",
    label: "Back patio",
    choices: [
      { id: "paving", label: "Paving", tier: "included" },
      { id: "deck", label: "Timber deck", tier: "upgrade" },
    ],
  },
  roofline: {
    id: "facade",
    label: "Roofline",
    choices: [
      { id: "gable", label: "Gable", tier: "included" },
      { id: "hip", label: "Hip", tier: "included", note: "The roof slopes on all four sides" },
    ],
  },
} satisfies Record<string, HomeOption>

const solar = (label: string): HomeOption => ({
  id: "solar",
  label: "Solar panels",
  choices: [
    { id: "no", label: "None", tier: "included" },
    { id: "yes", label, tier: "upgrade" },
  ],
})

const only = (option: HomeOption, on: SceneId[]): HomeOption => ({ ...option, on })

const STREET_VIEWS = [
  { value: "street", label: "Street" },
  { value: "aerial", label: "Aerial" },
  { value: "garden", label: "Garden" },
]

const ELEVATION_NOTE =
  "Our own sample design, not a client project. The drawing shows only the front, so the back, rooms, garden and street are assumed. An artist's impression, not for construction."

const LOOKS = {
  coastal: { brick: "white", cladding: "white", roof: "light", joinery: "white", garage: "white", door: "sage", trim: "white", drive: "concrete", fence: "natural" },
  heritage: { brick: "red", cladding: "sage", roof: "slate", joinery: "white", garage: "sage", door: "red", trim: "white", drive: "cobble", fence: "dark" },
  cedar: { brick: "white", cladding: "cedar", roof: "black", joinery: "black", garage: "cedar", door: "dark", trim: "black", drive: "aggregate", fence: "dark" },
  mono: { brick: "charcoal", cladding: "black", roof: "black", joinery: "black", garage: "charcoal", door: "natural", trim: "black", drive: "concrete", fence: "black" },
}

/** The parts of a scheme that this home has. */
const look = (id: string, label: string, scheme: Record<string, string>, parts: string[], more: Record<string, string> = {}): Look => ({
  id,
  label,
  finishes: { ...Object.fromEntries(Object.entries(scheme).filter(([k]) => parts.includes(k))), ...more },
})

const INSIDE: SceneId[] = ["open", "inside"]
const OUTSIDE: SceneId[] = ["outside"]

const ALL_PARTS = Object.keys(EXTERIOR)
const HOME_PARTS = ALL_PARTS.filter((p) => p !== "garage")
const SMALL_PARTS = HOME_PARTS.filter((p) => p !== "brick")
const FLAT_PARTS = HOME_PARTS.filter((p) => p !== "roof")

export const homeDesigns: HomeDesign[] = [
  {
    id: "home",
    label: "Single-level home",
    summary: "3 bedrooms, 140 m² floor plan",
    madeFrom: "Built from a floor plan",
    poster: "/v4/render-examples/interactive/posters/home.webp",
    drawing: {
      src: "/v4/render-examples/example-floor-plan.svg",
      alt: "Floor plan of a 14 by 10 metre home: living and kitchen, three bedrooms, bathroom, laundry and entry with a study",
    },
    scenes: [
      {
        id: "outside",
        label: "Outside",
        model: "single-v1",
        modelAlt: "3D model of a single-level brick home on its street, with a front garden, driveway and back lawn. Drag to turn it.",
        views: STREET_VIEWS,
      },
      {
        id: "open",
        label: "Roof off",
        model: "home-v1",
        modelAlt:
          "3D model of the same home with the roof off, showing the furnished kitchen, living room, bedrooms, bathroom and laundry. Drag to turn it.",
        views: [
          { value: "whole", label: "Whole home" },
          { value: "plan", label: "From above" },
          { value: "kitchen", label: "Kitchen" },
          { value: "bath", label: "Bathroom" },
          { value: "room3", label: "Room 3" },
        ],
      },
      {
        id: "inside",
        label: "Walk inside",
        model: "home-inside-v1",
        modelAlt: "Eye-level view inside the furnished home. Drag to look around, and tap the floor to walk there.",
        views: [
          { value: "living", label: "Living" },
          { value: "kitchen", label: "Kitchen" },
          { value: "room1", label: "Main bedroom" },
          { value: "room2", label: "Bedroom 2" },
          { value: "room3", label: "Room 3" },
          { value: "bath", label: "Bathroom" },
          { value: "entry", label: "Study" },
        ],
      },
    ],
    parts: [
      ...exterior({ brick: "white", cladding: "cedar", roof: "black" }, { brick: 92, cladding: 26, roof: 183 }, OUTSIDE),
      ...exterior({ joinery: "black" }, {}),
      ...exterior({ door: "natural", trim: "black", drive: "aggregate", fence: "dark" }, { drive: 36 }, OUTSIDE),
      {
        id: "floor",
        label: "Floors",
        on: INSIDE,
        mats: ["floor"],
        area: 125,
        finishes: [
          { id: "oak", label: "Natural oak", swatch: "#ac8d6a", tier: "included", map: "floor" },
          { id: "pale", label: "Pale ash", swatch: "#d2be9f", tier: "included", map: "floor-pale" },
          { id: "dark", label: "Dark walnut", swatch: "#5f4633", tier: "upgrade", map: "floor-dark" },
          { id: "concrete", label: "Polished concrete", swatch: "#b0ada7", tier: "upgrade", map: "concrete" },
        ],
      },
      {
        id: "wall",
        label: "Wall paint",
        on: INSIDE,
        mats: ["wall"],
        finishes: [
          { id: "white", label: "Warm white", swatch: "#eeeae2", tier: "included", color: "#eeeae2" },
          { id: "sage", label: "Soft sage", swatch: "#c3ccbd", tier: "included", color: "#c3ccbd" },
          { id: "clay", label: "Clay", swatch: "#dcc3b0", tier: "included", color: "#dcc3b0" },
          { id: "blue", label: "Pale blue", swatch: "#c5d0d8", tier: "included", color: "#c5d0d8" },
        ],
      },
      {
        id: "cabinet",
        label: "Cabinets",
        on: INSIDE,
        mats: ["cabinet"],
        finishes: [
          { id: "sage", label: "Sage", swatch: "#6f7f70", tier: "included", color: "#6f7f70" },
          { id: "white", label: "White", swatch: "#eeece6", tier: "included", color: "#eeece6" },
          { id: "navy", label: "Navy", swatch: "#33435c", tier: "included", color: "#33435c" },
          { id: "oak", label: "Oak veneer", swatch: "#cdb08a", tier: "upgrade", map: "door", color: "#f0d9b8" },
        ],
      },
      {
        id: "bench",
        label: "Benchtops",
        on: INSIDE,
        mats: ["bench"],
        finishes: [
          { id: "white", label: "White stone", swatch: "#eae8e3", tier: "included", map: "stone-white" },
          { id: "dark", label: "Dark stone", swatch: "#3c3c3e", tier: "upgrade", map: "stone-dark" },
          { id: "timber", label: "Timber", swatch: "#c4a57c", tier: "included", map: "door", color: "#e3c79f" },
        ],
      },
      {
        id: "tile",
        label: "Bathroom tiles",
        on: INSIDE,
        mats: ["tile"],
        area: 15,
        finishes: [
          { id: "light", label: "Light stone", swatch: "#dad7cf", tier: "included", map: "tile-light" },
          { id: "dark", label: "Dark stone", swatch: "#5c5e60", tier: "included", map: "tile-dark" },
          { id: "green", label: "Green", swatch: "#7a8c7c", tier: "upgrade", map: "tile-green" },
        ],
      },
      {
        id: "inner",
        label: "Inside doors",
        on: INSIDE,
        mats: ["idoor"],
        finishes: [
          { id: "white", label: "White", swatch: "#f0eee8", tier: "included", color: "#f0eee8" },
          { id: "oak", label: "Oak", swatch: "#cdb08a", tier: "upgrade", map: "door", color: "#f0d9b8" },
        ],
      },
    ],
    options: [
      only(OUTSIDE_OPTIONS.roofline, OUTSIDE),
      {
        id: "carport",
        label: "Carport",
        on: OUTSIDE,
        choices: [
          { id: "no", label: "Open driveway", tier: "included", note: "As the drawing shows it" },
          { id: "yes", label: "Single carport", tier: "upgrade" },
        ],
      },
      only(OUTSIDE_OPTIONS.outside, OUTSIDE),
      only(solar("10 panels"), OUTSIDE),
      {
        id: "kitchen",
        label: "Kitchen",
        on: INSIDE,
        choices: [
          { id: "island", label: "Island", tier: "included", note: "Island bench and a table for six" },
          { id: "table", label: "Long table", tier: "included", note: "No island, a table for eight" },
        ],
      },
      {
        id: "room3",
        label: "Room 3",
        on: INSIDE,
        choices: [
          { id: "bed", label: "Bedroom", tier: "included" },
          { id: "study", label: "Study", tier: "included" },
          { id: "nursery", label: "Nursery", tier: "included" },
        ],
      },
      {
        id: "bath",
        label: "Bathroom",
        on: INSIDE,
        choices: [
          { id: "tub", label: "Bath", tier: "included" },
          { id: "shower", label: "Walk-in shower", tier: "upgrade" },
        ],
      },
    ],
    looks: [
      { id: "original", label: "Original", finishes: {} },
      look("coastal", "Coastal", LOOKS.coastal, HOME_PARTS, { floor: "pale", wall: "blue", cabinet: "white" }),
      look("heritage", "Heritage", LOOKS.heritage, HOME_PARTS, { wall: "clay", cabinet: "oak", bench: "dark", tile: "green", inner: "oak" }),
      look("mono", "All black", LOOKS.mono, HOME_PARTS, { floor: "dark", cabinet: "navy", tile: "dark", inner: "oak" }),
    ],
    facts: ["Every wall, window and door sits where the plan draws it"],
    note: "Made from a sample drawing, not a client project. The plan gives no heights, roof, furniture or finishes, so those are assumed. An artist's impression, not for construction.",
  },
  {
    id: "family",
    label: "Two-storey home",
    summary: "Standalone, double garage",
    madeFrom: "Built from an elevation",
    poster: "/v4/render-examples/interactive/posters/family.webp",
    drawing: { src: "/v4/render-examples/interactive/family-elevation.svg", alt: "Front elevation drawing of a two-storey home with a double garage and a gabled front room" },
    scenes: [
      {
        id: "outside",
        label: "Outside",
        model: "family-v1",
        modelAlt: "3D model of a two-storey standalone home with a double garage, brick below and boards above. Drag to turn it.",
        views: STREET_VIEWS,
      },
    ],
    parts: exterior(
      { brick: "red", cladding: "white", roof: "slate", joinery: "white", garage: "white", door: "navy", trim: "white", drive: "aggregate", fence: "dark" },
      { brick: 147, cladding: 165, roof: 200, drive: 27 }
    ),
    options: [OUTSIDE_OPTIONS.roofline, OUTSIDE_OPTIONS.outside, solar("14 panels")],
    looks: [
      { id: "original", label: "Original", finishes: {} },
      look("coastal", "Coastal", LOOKS.coastal, ALL_PARTS),
      look("cedar", "Warm cedar", LOOKS.cedar, ALL_PARTS),
      look("mono", "All black", LOOKS.mono, ALL_PARTS),
    ],
    facts: ["All 6 front windows and doors match the elevation"],
    note: ELEVATION_NOTE,
  },
  {
    id: "townhouses",
    label: "Townhouses",
    summary: "A row of four, two storeys",
    madeFrom: "Built from an elevation",
    poster: "/v4/render-examples/interactive/posters/townhouses.webp",
    drawing: {
      src: "/v4/render-examples/example-elevation.svg",
      alt: "Architect's front elevation drawing of four two-storey gabled townhouses",
    },
    scenes: [
      {
        id: "outside",
        label: "Outside",
        model: "townhouses-v3",
        modelAlt:
          "3D model of four two-storey gabled townhouses with brick below and boards above, on a street with driveways, gardens and trees. Drag to turn it.",
        views: STREET_VIEWS,
      },
    ],
    parts: exterior(
      { brick: "grey", cladding: "dark", roof: "slate", joinery: "black", garage: "charcoal", door: "dark", trim: "black", drive: "aggregate", fence: "dark" },
      { brick: 136, cladding: 203, roof: 338, drive: 52 }
    ),
    options: [
      {
        id: "front",
        label: "Front room",
        choices: [
          { id: "garage", label: "Garage", tier: "included", note: "As the drawing shows it" },
          { id: "room", label: "Study", tier: "upgrade", note: "A window and a room in place of the garage" },
        ],
      },
      OUTSIDE_OPTIONS.outside,
      solar("8 panels a home"),
    ],
    looks: [
      { id: "original", label: "Original", finishes: {} },
      look("coastal", "Coastal", LOOKS.coastal, ALL_PARTS),
      look("heritage", "Heritage", LOOKS.heritage, ALL_PARTS),
      look("cedar", "Warm cedar", LOOKS.cedar, ALL_PARTS),
      look("mono", "All black", LOOKS.mono, ALL_PARTS),
    ],
    facts: ["All 20 front windows and doors match the elevation"],
    note: "Made from a sample drawing, not a client project. It shows only the front, so the back, rooms, gardens, street and finishes are assumed. An artist's impression, not for construction.",
  },
  {
    id: "duplex",
    label: "Duplex",
    summary: "Two homes side by side",
    madeFrom: "Built from an elevation",
    poster: "/v4/render-examples/interactive/posters/duplex.webp",
    drawing: { src: "/v4/render-examples/interactive/duplex-elevation.svg", alt: "Front elevation drawing of a pair of two-storey homes with single garages" },
    scenes: [
      {
        id: "outside",
        label: "Outside",
        model: "duplex-v1",
        modelAlt: "3D model of a pair of two-storey homes side by side, each with a garage and its own back garden. Drag to turn it.",
        views: STREET_VIEWS,
      },
    ],
    parts: exterior(
      { brick: "charcoal", cladding: "sage", roof: "black", joinery: "black", garage: "charcoal", door: "natural", trim: "black", drive: "concrete", fence: "dark" },
      { brick: 156, cladding: 186, roof: 172, drive: 35 }
    ),
    options: [OUTSIDE_OPTIONS.outside, solar("12 panels a home")],
    looks: [
      { id: "original", label: "Original", finishes: {} },
      look("coastal", "Coastal", LOOKS.coastal, ALL_PARTS),
      look("cedar", "Warm cedar", LOOKS.cedar, ALL_PARTS),
      look("heritage", "Heritage", LOOKS.heritage, ALL_PARTS),
    ],
    facts: ["All 8 front windows and doors match the elevation"],
    note: ELEVATION_NOTE,
  },
  {
    id: "small",
    label: "Small second home",
    summary: "60 m² for the back of a section",
    madeFrom: "Built from an elevation",
    poster: "/v4/render-examples/interactive/posters/small.webp",
    drawing: { src: "/v4/render-examples/interactive/small-elevation.svg", alt: "Front elevation drawing of a small single-level home with a gable roof" },
    scenes: [
      {
        id: "outside",
        label: "Outside",
        model: "small-v1",
        modelAlt: "3D model of a small single-level home with a patio at the front. Drag to turn it.",
        views: STREET_VIEWS,
      },
    ],
    parts: exterior(
      { cladding: "cedar", roof: "black", joinery: "black", door: "dark", trim: "black", drive: "aggregate", fence: "dark" },
      { cladding: 72, roof: 88, drive: 12 }
    ),
    options: [
      {
        id: "facade",
        label: "Roofline",
        choices: [
          { id: "gable", label: "Gable", tier: "included", note: "As the drawing shows it" },
          { id: "mono", label: "Single slope", tier: "included" },
        ],
      },
      { ...OUTSIDE_OPTIONS.outside, label: "Front patio" },
      solar("6 panels"),
    ],
    looks: [
      { id: "original", label: "Original", finishes: {} },
      look("coastal", "Coastal", LOOKS.coastal, SMALL_PARTS),
      look("heritage", "Heritage", LOOKS.heritage, SMALL_PARTS),
      look("mono", "All black", LOOKS.mono, SMALL_PARTS),
    ],
    facts: ["All 3 front windows and doors match the elevation"],
    note: ELEVATION_NOTE,
  },
  {
    id: "apartments",
    label: "Apartments",
    summary: "Three levels, six homes",
    madeFrom: "Built from an elevation",
    poster: "/v4/render-examples/interactive/posters/apartments.webp",
    drawing: { src: "/v4/render-examples/interactive/apartments-elevation.svg", alt: "Front elevation drawing of a three-level apartment building with balconies" },
    scenes: [
      {
        id: "outside",
        label: "Outside",
        model: "apartments-v1",
        modelAlt: "3D model of a three-level apartment building with balconies on its street. Drag to turn it.",
        views: STREET_VIEWS,
      },
    ],
    parts: exterior({ brick: "charcoal", cladding: "white", joinery: "black", door: "natural", trim: "black", drive: "concrete", fence: "dark" }, { brick: 150, cladding: 335, drive: 42 }),
    options: [
      {
        id: "rail",
        label: "Balconies",
        choices: [
          { id: "glass", label: "Glass", tier: "included" },
          { id: "battens", label: "Timber battens", tier: "upgrade" },
        ],
      },
      solar("12 panels on the roof"),
    ],
    looks: [
      { id: "original", label: "Original", finishes: {} },
      look("coastal", "Coastal", LOOKS.coastal, FLAT_PARTS),
      look("cedar", "Warm cedar", LOOKS.cedar, FLAT_PARTS),
      look("mono", "All black", LOOKS.mono, FLAT_PARTS),
    ],
    facts: ["All 15 front windows and doors match the elevation"],
    note: ELEVATION_NOTE,
  },
]

export type Selection = {
  /** Finish id for each part. */
  finishes: Record<string, string>
  /** Choice id for each option. */
  options: Record<string, string>
}

export const defaultSelection = (home: HomeDesign): Selection => ({
  finishes: Object.fromEntries(home.parts.map((p) => [p.id, p.finishes[0].id])),
  options: Object.fromEntries(home.options.map((o) => [o.id, o.choices[0].id])),
})

export function lookSelection(home: HomeDesign, look: Look, options: Selection["options"]): Selection {
  return { finishes: { ...defaultSelection(home).finishes, ...look.finishes }, options }
}

/** The look whose finishes are all in place, if any. */
export const currentLook = (home: HomeDesign, selection: Selection) =>
  home.looks.find((look) => {
    const all = lookSelection(home, look, selection.options).finishes
    return home.parts.every((p) => all[p.id] === selection.finishes[p.id])
  })?.id ?? ""

export const finishOf = (part: Part, selection: Selection) =>
  part.finishes.find((f) => f.id === selection.finishes[part.id]) ?? part.finishes[0]

export const choiceOf = (option: HomeOption, selection: Selection) =>
  option.choices.find((c) => c.id === selection.options[option.id]) ?? option.choices[0]

/** "brick.red_roof.black": only what differs from the standard home, so shared links stay short. */
export function encodeSelection(home: HomeDesign, selection: Selection): string {
  const base = defaultSelection(home)
  return [
    ...home.parts.filter((p) => selection.finishes[p.id] !== base.finishes[p.id]).map((p) => `${p.id}.${selection.finishes[p.id]}`),
    ...home.options.filter((o) => selection.options[o.id] !== base.options[o.id]).map((o) => `${o.id}.${selection.options[o.id]}`),
  ].join("_")
}

/** Reads a shared link. Anything it doesn't recognise is ignored. */
export function decodeSelection(home: HomeDesign, code: string): Selection {
  const selection = defaultSelection(home)
  for (const pair of code.split("_")) {
    const [id, value] = pair.split(".")
    if (home.parts.find((p) => p.id === id)?.finishes.some((f) => f.id === value)) selection.finishes[id] = value
    if (home.options.find((o) => o.id === id)?.choices.some((c) => c.id === value)) selection.options[id] = value
  }
  return selection
}

/** The parts and options that belong to a scene. */
export const inScene = <T extends { on?: SceneId[] }>(list: T[], scene: SceneId) => list.filter((x) => !x.on || x.on.includes(scene))

/** The choices as a plain list, for the summary, the clipboard and an email. */
export function describeSelection(home: HomeDesign, selection: Selection) {
  return [
    ...home.options.map((o) => ({ id: o.id, part: o.label, choice: choiceOf(o, selection).label, tier: choiceOf(o, selection).tier })),
    ...home.parts.map((p) => ({ id: p.id, part: p.label, choice: finishOf(p, selection).label, tier: finishOf(p, selection).tier })),
  ]
}

/** The scene with this id, or the home's first one. */
export const sceneOf = (home: HomeDesign, id: string | null) => home.scenes.find((s) => s.id === id) ?? home.scenes[0]
