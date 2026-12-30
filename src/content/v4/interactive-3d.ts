/**
 * Copy for interactive 3D: the viewer, the real street tool, the service page
 * (/renders/interactive-3d), the home page section and the prices. The sample homes themselves are
 * in homes-3d.ts.
 *
 * Karan sets the prices. Set `pricesAreProposed` to true while new ones are being decided, and every
 * page that shows them says so.
 */

export const interactive3dPath = "/renders/interactive-3d"

// ─── The viewer ─────────────────────────────────────────────

export const studioCopy = {
  open: "Build it in 3D",
  loading: "Loading the home…",
  retry: "Try again",
  error: "The 3D view didn't load. Check your connection and try again.",
  flat: "This browser can't show 3D, so this is a picture of the original look. You can still choose finishes and share your list.",
  finishError: "That finish didn't load. Try again.",
  upgrade: "Upgrade",

  pickHome: "Choose a home",
  pickScene: "Outside or inside",
  pickView: "Choose a view",
  tapHint: "Drag to turn. Tap a surface to change it.",
  walkHint: "Drag to look around. Tap the floor to walk.",
  walkNote: "You're at eye level. Pick a room to go straight there.",
  turnLeft: "Turn left",
  turnRight: "Turn right",
  closer: "Move closer",
  back: "Move back",
  forward: "Step forward",
  backward: "Step back",

  enterFull: "Full screen",
  exitFull: "Exit full screen",
  fullScreenTitle: "3D home, full screen",
  showPanel: "Show choices",
  hidePanel: "Hide choices",
  panelLabel: "What to change",
  tabs: [
    { id: "finishes", label: "Finishes" },
    { id: "plan", label: "Options" },
    { id: "apart", label: "Materials" },
    { id: "summary", label: "Summary" },
  ] as const,

  looks: "Ready-made looks",
  lookSet: "Look changed to",
  showOnly: "Show only this material",
  showAll: "Show everything",
  apart: {
    title: "Take the home apart",
    from: "Together",
    to: "Apart",
    value: (n: number) => (n === 0 ? "Together" : `${n}% apart`),
    pick: "Pick a material to see it on its own",
    note: "Areas are measured on the sample model. They're a guide, not a quantity take-off.",
  },
  summary: {
    count: (n: number) => (n === 0 ? "No upgrades chosen" : n === 1 ? "1 upgrade chosen" : `${n} upgrades chosen`),
    note: "Which choices are upgrades is made up for this sample. In yours, you decide.",
  },
  copyLink: "Copy link",
  linkCopied: "Link copied",
  copyList: "Copy the list",
  listCopied: "List copied",
  manualCopy: "Your browser blocked copying. Select the text and copy it here.",
  startOver: "Start over",

  slider: {
    from: "Drawing",
    to: "Home",
    label: "Build the home from the drawing",
    value: (n: number) => `${n}% built`,
  },
  intro: {
    title: "From the drawing to a home you can change",
    points: [
      "Swap brick, cladding, roof and paint",
      "Try different rooflines and room layouts",
      "See each material on its own",
      "Share a link to the version you made",
    ],
    /** Only one sample home has an inside, so a page showing just one of the others leaves this out. */
    walk: "Walk through the single-level home",
  },
}

// ─── The home on a real street ──────────────────────────────

export const realStreet = {
  label: "On a real street",
  title: "See the home where it will stand",
  lead: "Place a sample home, to scale, in a photo of a real place. Line it up once, then drag it along the ground.",
  pickMode: "Choose a picture",
  home: "Home",
  look: "Look",
  position: "Move the home",
  camera: "Match the photo",
  dragHint: "Drag the home to move it",
  place: "Place the home",
  loading: "Loading the home…",
  retry: "Try again",
  error: "The home didn't load. Check your connection and try again.",
  flat: "This browser can't show 3D, so the home can't be placed here. Try another browser or device.",
  sliders: {
    ahead: "Distance from the camera",
    across: "Left or right",
    turn: "Turn",
    height: "Camera height",
    tilt: "Camera tilt down",
    lens: "Lens",
  },
  photo: {
    label: "A photo",
    choose: "Use your own photo",
    unreadable: "That file couldn't be opened. Use a JPG, PNG or WebP photo.",
    ownAlt: "Your photo",
    sampleAlt: "An empty fenced section between neighbouring homes, seen from above the street. This sample picture was made with AI.",
    save: "Save the picture",
    saveError: "The picture couldn't be saved. Try again.",
    fileName: "home-on-its-street.jpg",
  },
  street: {
    label: "Google Street View",
    address: "Street address",
    placeholder: "Street, suburb and city",
    find: "Find",
    finding: "Finding that street…",
    none: "Google has no street picture near that address. Try a nearby one, or use a photo.",
    error: "Street View didn't load. Try again, or use a photo.",
    start: "Type an address to see its street.",
    needsKey: "Preview note: Street View is built but switched off. It needs a Google Maps key.",
  },
  note: "The sample section was made with AI and isn't a real address. Your own photo stays on your device. The home is drawn over the picture, so it covers anything standing in front of it, and its light won't change to match. Use it to judge size and position, not as a survey or a planning image.",
}

// ─── What builders can offer with it ────────────────────────

export const interactive3d = {
  meta: {
    title: "Interactive 3D homes for builders and developers | Scalr",
    description:
      "Turn a floor plan or elevation into a 3D home buyers can walk around, restyle and share. Made for builders and developers in Australia and New Zealand.",
  },
  hero: {
    label: "Interactive 3D",
    title: "Let buyers try the home before it's built",
    lead: "I turn your drawings into a 3D home that opens in a browser. Buyers change the brick, move the layout around, step inside and send you what they chose.",
    primary: "Try a sample home",
    secondary: "See prices",
  },
  studio: {
    label: "Try it",
    title: "Pick a home and make it yours",
    alone: { label: "See a home on its own page, the way you'd share it", href: "/3d/family" },
    lead: "Six sample homes, each built from the drawing you see first. Change one, take it apart, or open it full screen.",
  },
  offer: {
    label: "For builders",
    title: "What you can offer your buyers",
    lead: "Some large home companies run design studios for this. Yours can be a link.",
    items: [
      { title: "Their finishes", body: "Show the bricks, claddings, roofs and paints you actually supply, on the home they're buying." },
      { title: "Their layout", body: "Offer the plan changes you're happy to build, like a study in place of a garage, and leave out the ones you aren't." },
      { title: "What's included, what's extra", body: "Each choice is marked as included or an upgrade, so the talk about cost starts early." },
      { title: "A list, not a phone call", body: "Buyers send you a link and a written list of what they chose." },
      { title: "The home on its section", body: "Place the home in a photo of the site to show how big it will be." },
      { title: "Every home in the range", body: "Standalone homes, second homes, duplexes, townhouses and apartments all work the same way." },
    ],
  },
  steps: {
    label: "How it works",
    title: "From drawings to a link in four steps",
    items: [
      { title: "Send the drawings", body: "Floor plans, elevations, a site plan and your list of finishes. PDFs are fine." },
      { title: "I check them", body: "I tell you where the drawings disagree or leave something out before anything is built." },
      { title: "I build the home", body: "You get a private link to check, with two rounds of changes." },
      { title: "You share it", body: "Use the link, a QR code for the site sign, or put it on your own website." },
    ],
  },
  limits: {
    title: "What it isn't",
    body: "It looks like a clean model, not a photo, so most projects use both: renders for the ads, 3D for the buyer who wants to look closer. It's an artist's impression, not for construction, consent or measuring.",
  },
  faq: [
    {
      q: "What do you need from me?",
      a: "Floor plans and elevations at least. A site plan, roof plan and your list of finishes make it closer to the real home. Anything the drawings don't show, I ask about or mark as assumed.",
    },
    {
      q: "Can buyers walk inside?",
      a: "Yes, when there's a floor plan. On this page the single-level home has a full interior. The others show the outside only.",
    },
    {
      q: "Can I use my own brick and cladding range?",
      a: "Yes. Send a photo or sample of each one. The finishes on this page are generic, not a supplier's range.",
    },
    {
      q: "Does it work on a phone?",
      a: "It's made to, in current versions of Chrome, Safari, Edge and Firefox. There's no app to install.",
    },
    {
      q: "Can it go on my own website?",
      a: "Yes. You get a short piece of code that shows the home on any page.",
    },
    {
      q: "Will it help me sell faster?",
      a: "I can't promise that. It answers questions buyers usually ask in person, like how a finish looks or how big a room is, before they call.",
    },
  ],
}

/** The shorter section on /renders. */
export const rendersInteractive = {
  label: "Interactive 3D",
  title: "Let buyers change the home themselves",
  lead: "Pick a home and build it from its drawing. Then swap the brick, move the layout around, take it apart or step inside.",
  linkLabel: "Interactive 3D homes",
  linkBlurb: "A 3D home buyers can restyle, walk through and share.",
  faq: {
    q: "Can buyers change the finishes themselves?",
    a: "Not on a render, which is a still image. An interactive 3D home does that: buyers swap the brick, cladding and roof, pick between the plan options you offer and send you the version they made. It's sold on its own or with a renders pack.",
  },
  more: { label: "What builders can offer with it", href: interactive3dPath },
}

// ─── Prices ─────────────────────────────────────────────────

/** While true, pages say that the 3D prices are proposed, and search engines don't get them. */
export const pricesAreProposed = false

export type OfferId = "renders" | "3d" | "both"

export const offerTabs: { value: OfferId; label: string }[] = [
  { value: "renders", label: "Renders" },
  { value: "3d", label: "Interactive 3D" },
  { value: "both", label: "Both" },
]

export type Pack3d = {
  id: "single" | "builder" | "developer"
  name: string
  who: string
  price: string
  /** What the same two packs cost bought apart. Only on "both". */
  saving?: string
  features: string[]
  popular?: boolean
}

export const packs3d: Record<Exclude<OfferId, "renders">, Pack3d[]> = {
  "3d": [
    {
      id: "single",
      name: "Single home",
      who: "One home, from the outside",
      price: "NZ$1,690",
      features: ["The outside of one home in 3D", "3 ready-made looks", "Link, QR code and code for your website", "2 rounds of changes", "Hosting for 12 months"],
    },
    {
      id: "builder",
      name: "Builder plan",
      who: "One home that buyers can change",
      price: "NZ$2,990",
      popular: true,
      features: [
        "Outside, plus a furnished inside to walk through",
        "Up to 6 materials with 4 finishes each",
        "Up to 3 plan choices",
        "Included and upgrade labels you set",
        "Buyers send you their choices",
        "Link, QR code and code for your website",
        "2 rounds of changes, hosting for 12 months",
      ],
    },
    {
      id: "developer",
      name: "Developer campaign",
      who: "A whole development",
      price: "From NZ$5,900",
      features: ["The whole street on its site plan", "Several home types", "Everything in Builder plan for each type", "Priced to the number of home types"],
    },
  ],
  both: [
    { id: "single", name: "Single home", who: "Renders and 3D of one home", price: "NZ$2,490", saving: "NZ$390", features: ["Everything in the Single home renders pack", "Everything in the Single home 3D pack", "Matching finishes in both"] },
    { id: "builder", name: "Builder plan", who: "Renders, and a home buyers can change", price: "NZ$4,690", saving: "NZ$790", popular: true, features: ["Everything in the Builder plan renders pack", "Everything in the Builder plan 3D pack", "Matching finishes in both"] },
    { id: "developer", name: "Developer campaign", who: "The full campaign for a development", price: "From NZ$9,900", saving: "NZ$1,500", features: ["Everything in the Developer renders pack", "Everything in the Developer 3D pack", "Priced to your project"] },
  ],
}

export const pricing3d = {
  pickLabel: "Choose what you need",
  proposed: "Proposed prices, for review. Not final.",
  cta: { label: "Ask about this pack", href: "#contact" },
  hosting: "After the first year, hosting is NZ$290 a year for each home or development.",
  terms: "Prices in NZD. Pay for a single home when you approve it. Builder and Developer packs are half up front, half when you approve them.",
  save: (amount: string) => `Saves ${amount} on buying them apart`,
}

export const launchKit = {
  label: "For your first plan with Scalr",
  title: "First plan launch kit",
  price: "NZ$2,990",
  lead: "For builders selling their own design for the first time. Everything a buyer needs to see, in one go.",
  features: ["The Single home renders pack", "The same home in 3D, with finishes and plan choices", "A one-page website for the home, with an enquiry form", "Hosting for 12 months"],
  terms: "One per builder. In return, I write up the project as a case study once your home is on the market.",
  cta: { label: "Ask about the launch kit", href: "#contact" },
}

// ─── Home page section ──────────────────────────────────────

export const homeInteractive = {
  label: "New for builders",
  title: "One home, every version your buyer is thinking about",
  lead: "Send me the plan. Buyers get a 3D home they can restyle, walk through and send back to you.",
  pickLook: "Choose a look",
  looks: [
    { value: "original", label: "Original", alt: "Two-storey home with red brick below, white boards above and a slate grey roof" },
    { value: "coastal", label: "Coastal", alt: "The same home with pale brick, white boards and a light grey roof" },
    { value: "cedar", label: "Warm cedar", alt: "The same home with pale brick, cedar boards, a cedar garage door and a black roof" },
    { value: "mono", label: "All black", alt: "The same home with charcoal brick, black panels and a black roof" },
  ],
  primary: { label: "Try it in 3D", href: interactive3dPath },
  secondary: { label: "See renders", href: "/renders" },
  note: "My own sample design, not a client project.",
}
