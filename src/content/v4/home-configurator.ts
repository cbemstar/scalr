/**
 * Copy for /renders/3d-home-configurator: the pull-apart home, sold monthly to builders who sell the
 * same few homes again and again.
 *
 * The 3D home is a packed script with its own model and pictures, in public/v4/home-3d. Its readable
 * source and the scripts that make a home aren't in this repository. This page only passes it a
 * place to sit and shows the list of choices it reports back.
 *
 * Karan sets the prices.
 */

export const homeConfigurator = {
  meta: {
    title: "3D home configurator for small-home builders | Scalr",
    description:
      "Buyers pull your granny flat, cabin or modular home apart in 3D, see what each layer does and pick their finishes. NZ$149 a month for up to five homes.",
  },
  linkLabel: "3D home configurator",
  linkBlurb: "For builders who sell the same homes again and again. Buyers pull the home apart and pick their finishes.",
  hero: {
    label: "For small-home builders",
    title: "Let buyers take the home apart before you build it",
    lead: "For makers of granny flats, cabins and modular homes. Buyers pull out each layer, see what it does and pick their finish.",
    primary: "Tell me what you build",
    secondary: "See the price",
  },
  tool: {
    title: "The 3D home",
    pictureAlt: "A small cedar home with a black steel roof, a sliding door and a front garden",
    failed: "The 3D home didn’t load. Check your connection and reload the page.",
    note: "Sample design and finishes. The upgrade labels are made up. It’s for choosing finishes, not for building from.",
  },
  /** Shown only where the explorable home is on (EXPLORE_HOME_LIVE in next.config.ts). */
  walk: {
    label: "Go inside",
    title: "Or walk them through the whole home",
    lead: "Watch a sample home go up, go in the front door, pull any room apart and change the finishes. It’s a sample, so ask me about one for a home you build.",
    button: "Walk through the home",
    picture: "/v4/explore-home/still-hall.jpg",
    pictureAlt: "Looking from the entry of a sample home past the kitchen island to the living room and garden",
  },
  list: {
    label: "Their choices",
    title: "You get their choices as a list",
    lead: "Every finish they pick, layer by layer, with the upgrades marked. You can price it without a string of emails.",
    live: "Change something on the home above and this list changes with it.",
    cardTitle: "Your buyer’s choices",
    cardLead: (n: number) => `60 m² two-bedroom sample home. ${n === 0 ? "No upgrades" : n === 1 ? "1 upgrade" : `${n} upgrades`} to price.`,
    upgrade: "Upgrade",
    /** Shown before the 3D home has loaded, and to anyone without it. */
    sample: [
      { name: "Roofing", value: "Black", upgrade: false },
      { name: "Window and door frames", value: "Black", upgrade: false },
      { name: "Front door", value: "Dark stain", upgrade: false },
      { name: "Cladding", value: "Cedar", upgrade: false },
      { name: "Wall insulation", value: "Glass wool", upgrade: false },
      { name: "Cabinets", value: "Sage", upgrade: false },
      { name: "Benchtop", value: "Light stone", upgrade: false },
      { name: "Floor", value: "Oak", upgrade: false },
    ],
  },
  steps: {
    label: "How it works",
    title: "I make the home, your buyers use it",
    items: [
      { title: "You send the plans", body: "Plans, elevations, how your walls and roof are built up, and the finishes you offer. No 3D files needed." },
      { title: "I make it in 3D", body: "Your layers, your names, your included and upgrade finishes. You check it before anyone else sees it." },
      { title: "It goes on your website", body: "Buyers open it on a phone or a computer. There’s nothing for them to install." },
    ],
  },
  price: {
    label: "Price",
    title: "One monthly price for up to five homes",
    monthly: {
      name: "Keep your homes live",
      price: "NZ$149",
      amount: 149,
      unit: "a month",
      features: [
        "Up to 5 homes live at once",
        "Hosting, a link and code for your website",
        "A list of each buyer’s choices, for them to send you",
        "Finishes and upgrade labels changed for you when your range changes",
      ],
      cta: "Ask about your homes",
    },
    making: {
      name: "Make each home in 3D",
      price: "From NZ$2,990",
      amount: 2990,
      unit: "once per home",
      body: "The price depends on the design and how many layers it has. I give you a fixed price once I’ve seen your plans.",
      sum: "One home comes to NZ$4,778 or more over the first year, with the monthly price included.",
    },
    note: "Prices are in New Zealand dollars, wherever you build. There’s no builder login yet, so you tell me what to change and I change it.",
  },
  faq: [
    {
      q: "Can I upload a plan and make the home myself?",
      a: "No. I make each home so it matches what you build. You choose the finishes, the names and what counts as an upgrade.",
    },
    {
      q: "My walls and roof are built differently. Does that matter?",
      a: "No. Panels, steel frames, piles or a trailer base each get their own layers and their own explanations.",
    },
    {
      q: "I only sell one design. Is this for me?",
      a: "Probably not. The Builder plan for interactive 3D covers one home, and its price includes hosting for the first 12 months.",
    },
    {
      q: "Will it work on my buyers’ phones?",
      a: "It’s made to work on phones. A phone too old to draw 3D shows a picture of the home instead.",
    },
    {
      q: "Can buyers see prices?",
      a: "The sample marks each finish as included or an upgrade. You keep the prices, so you can quote each buyer yourself.",
    },
    {
      q: "Does it replace my drawings?",
      a: "No. It helps buyers understand the home and choose finishes. Your drawings and consent documents stay the record.",
    },
  ],
  form: {
    label: "Enquire",
    title: "Tell me what you build",
    lead: "Tell me about one design you sell often. I’ll reply within two business days with what it would take to make it.",
    /** How the enquiry is labelled in the email. Must match a topic /api/contact accepts. */
    topic: "3D home configurator",
    fields: {
      name: { label: "Your name", required: "Please tell me your name." },
      email: { label: "Email", required: "Please add your email so I can reply.", invalid: "That email doesn’t look right. Check it for typos." },
      business: { label: "Business name", required: "Please add your business name." },
      country: { label: "Country", required: "Please add your country." },
      builds: { label: "What you build", options: ["Granny flats and backyard homes", "Cabins and tiny homes", "Modular or prefab homes", "Something else"] },
      designs: { label: "Designs you sell again and again", options: ["1 or 2", "3 to 5", "6 to 10", "More than 10"] },
      message: { label: "Anything else", placeholder: "A link to one of your designs helps." },
    },
    errorSummary: "Please fix the highlighted fields.",
    submit: "Send enquiry",
    sending: "Sending…",
    sent: { title: "Thanks, your enquiry is sent.", body: "It’s in my inbox. I reply within two business days, usually sooner." },
    fallback: {
      title: "Almost there.",
      body: "Your enquiry didn’t send from here. Tap below to send it from your email app. It’s already filled in.",
      emailLabel: "Send it by email",
    },
  },
} as const
