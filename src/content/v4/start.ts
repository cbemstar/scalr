/**
 * /start — the "Start here" questionnaire. A few quick questions about the business, where the
 * week goes, the tools it runs on and how it feels about AI. The visitor sees their likely first
 * wins straight away; Karan gets a pre-call brief (src/lib/v4/start-brief.ts) by email.
 *
 * Problems and wording come from docs/seo/research/problem-map.md. Option ids are stored with
 * each lead, so rename labels freely but keep ids stable.
 */

export type Option = { id: string; label: string }

const o = (id: string, label: string): Option => ({ id, label })

export const startQuestions = {
  industry: {
    label: "What kind of business is it?",
    options: [
      o("trades", "Trades or construction"),
      o("property", "Property or real estate"),
      o("professional", "Professional services (accounting, legal, consulting)"),
      o("health", "Health or a clinic"),
      o("hospitality", "Hospitality or retail"),
      o("other", "Something else"),
    ],
  },
  team: {
    label: "How many people work in it, including you?",
    options: [o("solo", "Just me"), o("2-5", "2–5"), o("6-20", "6–20"), o("20+", "More than 20")],
  },
  drains: {
    label: "Which jobs take the most of your time? Pick up to three.",
    max: 3,
    options: [
      o("quotes", "Writing quotes or estimates"),
      o("followups", "Following up quotes and leads"),
      o("enquiries", "Replying to enquiries and missed calls"),
      o("invoices", "Invoicing and chasing payments"),
      o("inbox", "Keeping on top of email"),
      o("paperwork", "Job notes, forms and paperwork"),
      o("copying", "Typing the same details into different apps"),
      o("content", "Social posts and marketing content"),
      o("reports", "Reports and getting numbers together"),
    ],
  },
  hours: {
    label: "Roughly how many hours a week go on admin?",
    options: [o("<5", "Under 5"), o("5-10", "5–10"), o("10-20", "10–20"), o("20+", "More than 20")],
  },
  email: {
    label: "Which email and office tools do you use? Pick any.",
    options: [
      o("google", "Google (Gmail, Workspace)"),
      o("microsoft", "Microsoft 365 (Outlook)"),
      o("other", "Something else"),
      o("unsure", "Not sure"),
    ],
  },
  accounts: {
    label: "Accounting software",
    options: [
      o("xero", "Xero"),
      o("myob", "MYOB"),
      o("quickbooks", "QuickBooks"),
      o("hnry", "Hnry"),
      o("none", "None or something else"),
    ],
  },
  jobs: {
    label: "Where do you keep track of jobs and customers? Pick any.",
    options: [
      o("tradify", "Tradify"),
      o("servicem8", "ServiceM8"),
      o("fergus", "Fergus"),
      o("crm", "A CRM (HubSpot, Pipedrive or similar)"),
      o("sheets", "Spreadsheets"),
      o("head", "Mostly in my head or on paper"),
      o("other", "Something else"),
    ],
  },
  ads: {
    label: "Do you run Google Ads?",
    options: [o("yes", "Yes"), o("stopped", "Tried them and stopped"), o("no", "No")],
  },
  ai: {
    label: "Where are you with AI so far?",
    options: [
      o("none", "Haven't really tried it"),
      o("some", "I use ChatGPT or similar now and then"),
      o("team", "My team uses it regularly"),
      o("stalled", "Tried it, but it didn't stick"),
    ],
  },
  worries: {
    label: "What worries you about using AI? Pick any.",
    options: [
      o("privacy", "Client data and privacy"),
      o("wrong", "It getting things wrong"),
      o("robot", "Sounding like a robot to customers"),
      o("time", "Time to set it up and learn it"),
      o("cost", "Cost"),
      o("start", "Not knowing where to start"),
    ],
  },
  wish: {
    label: "If you could get one thing off your plate, what would it be?",
    placeholder: "For example: writing up quotes after a long day on site",
  },
  timing: {
    label: "When would you like help?",
    options: [
      o("now", "As soon as possible"),
      o("soon", "In the next 1–3 months"),
      o("exploring", "Just exploring for now"),
    ],
  },
  budget: {
    label: "What monthly budget feels comfortable for ongoing help?",
    hint: "Just a rough guide so I suggest something that fits. It doesn't commit you to anything.",
    options: [
      o("<500", "Under $500"),
      o("500-1000", "$500–1,000"),
      o("1000-2000", "$1,000–2,000"),
      o("2000+", "$2,000 or more"),
      o("unsure", "Not sure yet"),
    ],
  },
} as const

/** What the visitor sees for each time drain, and what Karan should look at. */
export const wins: Record<string, { title: string; body: string; check: string }> = {
  quotes: {
    title: "Quotes drafted for you",
    body: "Describe the job in a voice note or a few photos and get a quote drafted in your format, from your own price list. You check it and send.",
    check: "Ask for 3 recent quotes and their price list or rates.",
  },
  followups: {
    title: "Follow-ups that run themselves",
    body: "A friendly check-in drafted a few days after each quote, so no job goes quiet just because nobody chased it.",
    check: "How many quotes go out a month, and what share are won?",
  },
  enquiries: {
    title: "No more lost enquiries",
    body: "A quick, human-sounding reply to every web enquiry and missed call, with the details passed straight to you. Not a robot answering your phone.",
    check: "Where do enquiries arrive (phone, form, Facebook, email) and how fast are they answered?",
  },
  invoices: {
    title: "Invoices and reminders handled",
    body: "Invoices raised from your job notes and polite payment reminders in your tone, which you can see and stop at any time.",
    check: "How are invoices raised now, and how many are overdue right now?",
  },
  inbox: {
    title: "A calmer inbox",
    body: "Email sorted by what needs you, with replies drafted in your voice for you to approve.",
    check: "Which kinds of emails eat the most time? Get two or three examples.",
  },
  paperwork: {
    title: "Paperwork from a voice memo",
    body: "Talk through the job on the drive home and get tidy job notes, forms or reports written up for you to check.",
    check: "Which forms or notes are filled in after each job, and where do they live?",
  },
  copying: {
    title: "Type it once",
    body: "Your tools connected properly so customer and job details are entered once, not three times. Sometimes that means fewer tools, not more.",
    check: "Map which details get copied from where to where.",
  },
  content: {
    title: "Marketing content from your real work",
    body: "Posts and emails drafted from your jobs, photos and reviews, so they sound like you, not generic AI.",
    check: "What do they post now, where, and how often?",
  },
  reports: {
    title: "Your numbers in one place",
    body: "A short monthly summary of enquiries, jobs and money pulled together for you, instead of hours in spreadsheets.",
    check: "Which numbers do they check each month, and where from?",
  },
}

export const startPage = {
  meta: {
    title: "Start here — find what to hand over first",
    description:
      "Answer a few quick questions about your business and where your week goes. See the jobs most worth handing to AI, and Karan comes to your intro call with ideas for your business.",
  },
  label: "Start here",
  title: "Find what to hand over first",
  lead: "A few quick questions about your business and where your week goes. You'll see the jobs most worth handing over straight away, and I'll come to our call already knowing how your business runs.",
  aside: {
    eyebrow: "About 4 minutes",
    body: "No sign-up. Your answers only go to me.",
  },
  steps: ["Your business", "Your week", "Your tools", "AI so far", "What would help", "Your details"],
  contact: {
    name: { label: "Your name", required: "Please enter your name." },
    email: {
      label: "Email",
      required: "Please enter your email.",
      invalid: "That email doesn't look right.",
    },
    business: { label: "Business name" },
    website: { label: "Website", placeholder: "Optional" },
    phone: { label: "Phone", placeholder: "Optional" },
  },
  required: "Please choose an answer.",
  pickOne: "Please pick at least one.",
  privacy:
    "Your answers are emailed to me and stored privately so I can prepare for our call. I won't add you to a mailing list or share them.",
  back: "Back",
  next: "Next",
  submit: "See my first wins",
  sending: "Sending…",
  result: {
    title: "Here's where I'd start",
    lead: "Based on your answers, these are the jobs most worth handing over first. AI drafts, you approve: nothing goes to a customer without your yes.",
    next: "I'll email you within one working day to set up a free 30-minute video call. I'll bring one of these worked through for your business.",
    book: "Pick a time for a free 30-minute video call. I'll bring one of these worked through for your business.",
    bookTimes: "Times are NZ time: weekday evenings, Saturday afternoons and Sundays.",
    bookTitle: "Book a free 30-minute call",
    fallback:
      "Your answers didn't send, so I haven't received them. Please email me instead and mention the wins below, or try again.",
  },
} as const
