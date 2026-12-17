/**
 * /nz-small-business-statistics — sourced statistics on NZ small businesses online: websites,
 * digital marketing, AI, online shopping and cyber security. Built for reporters and writers to
 * cite (Qwoted answers link here).
 *
 * Rules (docs/seo/CONTENT_STANDARDS.md): every figure is quoted as its source reports it, with
 * the source and its date beside it. Never round, combine or restate a figure beyond what the
 * source says. No client numbers unless Karan supplies them. Check against
 * docs/seo/fact-checks/nz-small-business-statistics.md before changing a figure, and update
 * UPDATED only when the figures change.
 */

import { v4Routes } from "./site"

export const nzStatsRoute = v4Routes.nzStats

export const UPDATED_ISO = "2026-12-18"
export const UPDATED = "18 December 2026"
export const PUBLISHED_ISO = "2026-12-18"

export type StatSource = {
  id: string
  /** Who published it. */
  publisher: string
  title: string
  url: string
  /** When the source was published. */
  published: string
  /** Who was asked or measured, and when. */
  method: string
  /** Honest grade of the evidence. */
  grade: "Official statistics" | "Representative survey" | "Vendor survey" | "Official reports" | "Company data"
}

export type Stat = {
  /** The headline figure, exactly as the source gives it. */
  figure: string
  /** What it means, in the source's terms. */
  text: string
  source: string
}


export type ChartDatum = {
  label: string
  value: number
  /** Shown instead of value + "%". */
  display?: string
  /** "context" = neutral grey (None, Don't know). */
  tone?: "main" | "context"
  /** Split bars: don't print a number for this part (the source doesn't state it). */
  hideValue?: boolean
  /** Bars: the ink bar, the point of the chart (default: the first row). */
  highlight?: boolean
}

type ChartBase = {
  id: string
  title: string
  subtitle?: string
  /** Who was asked, in a line. */
  base?: string
  source: string
}

export type ChartSpec = ChartBase &
  (
    | { kind: "bars"; data: ChartDatum[]; max?: number }
    | { kind: "columns"; data: ChartDatum[] }
    | { kind: "split"; data: ChartDatum[] }
    | { kind: "compare"; series: [string, string]; unit: string; data: { label: string; a: number; b: number }[]; max?: number }
    | { kind: "change"; from: { label: string; value: number; display: string }; to: { label: string; value: number; display: string } }
    | { kind: "coins"; of: number; filled: number; display: string; label: string }
  )

export type StatSection = {
  id: string
  title: string
  intro: string
  stats: Stat[]
  charts?: ChartSpec[]
  note?: string
}

export const statSources: StatSource[] = [
  {
    id: "mbie-digital",
    publisher: "MBIE and Research New Zealand",
    title: "Business Digital Capability: Annual Report",
    url: "https://www.mbie.govt.nz/dmsdocument/32326-business-digital-capability-may-2026-pdf",
    published: "May 2026",
    method:
      "Online survey of 2,508 NZ business owners and senior managers, October to November 2025, weighted by business size and industry. Maximum margin of error ±2.8%.",
    grade: "Representative survey",
  },
  {
    id: "internetnz",
    publisher: "InternetNZ (research by Yabble)",
    title: "2025 .nz consumers and businesses research",
    url: "https://internetnz.nz/dotnz-research/2025-nz-consumers-and-businesses-research/",
    published: "November 2025",
    method:
      "Online survey of 750 NZ businesses (±3.6%) and 500 consumers aged 18+ (±4.4%), 31 July to 21 August 2025.",
    grade: "Representative survey",
  },
  {
    id: "internetnz-summary",
    publisher: "InternetNZ (research by Yabble)",
    title: "2025 .nz consumers and businesses research: summary report",
    url: "https://internetnz.nz/assets/DotNZ-Research-2025-Summary.pdf",
    published: "November 2025",
    method: "Summary of the 2025 .nz research above (750 businesses, 500 consumers).",
    grade: "Representative survey",
  },
  {
    id: "internetnz-release",
    publisher: "InternetNZ",
    title: "NZ business embracing AI but missing customer connections",
    url: "https://internetnz.nz/news-and-articles/nz-business-embracing-ai-but-missing-customer-connections/",
    published: "27 November 2025",
    method: "Media release on the 2025 .nz research above.",
    grade: "Representative survey",
  },
  {
    id: "statsnz-bd-2026",
    publisher: "Stats NZ",
    title: "New Zealand business demography statistics: At February 2026",
    url: "https://www.stats.govt.nz/information-releases/new-zealand-business-demography-statistics-at-february-2026/",
    published: "30 October 2026",
    method:
      "Annual count of economically significant enterprises producing goods and services in New Zealand, at February 2026. Figures are provisional.",
    grade: "Official statistics",
  },
  {
    id: "mbie-factsheet",
    publisher: "MBIE, using Stats NZ data",
    title: "Small business in New Zealand 2025 factsheet",
    url: "https://www.mbie.govt.nz/dmsdocument/32448-small-business-and-manufacturing-fact-sheets-2026-pdf",
    published: "2026 (2025 data)",
    method: "Stats NZ Business Demography Survey.",
    grade: "Official statistics",
  },
  {
    id: "sobo-ai",
    publisher: "MBIE, Stats NZ and Ipsos",
    title: "Survey of Business Operations 2026: Artificial Intelligence summary report",
    url: "https://www.mbie.govt.nz/dmsdocument/32796-survey-of-business-operations-2026-summary-report-artificial-intelligence-pdf",
    published: "26 November 2026",
    method:
      "9,900 completed surveys from businesses with 6 or more employees (about 49% response), 8 June to 26 July 2026, weighted. Businesses with fewer than 6 staff are not included.",
    grade: "Official statistics",
  },
  {
    id: "myob",
    publisher: "MYOB",
    title: "AI uptake rises among New Zealand's SMEs, but maturity gap emerges",
    url: "https://www.myob.com/nz/press-releases/ai-uptake-rises-among-new-zealands-smes-but-maturity-gap-emerges",
    published: "29 July 2026",
    method: "MYOB Business Monitor 2026. The release does not give the sample size or fieldwork dates.",
    grade: "Vendor survey",
  },
  {
    id: "nzpost",
    publisher: "NZ Post",
    title: "Retail spend online fuelled by strong domestic spending",
    url: "https://www.nzpost.co.nz/about-us/media-centre/media-release/retail-spend-online-fuelled-by-strong-domestic-spending",
    published: "11 July 2026",
    method: "NZ Post eCommerce Market Sentiments Report, 2025 compared with 2024.",
    grade: "Company data",
  },
  {
    id: "ncsc",
    publisher: "National Cyber Security Centre (NCSC)",
    title: "Quarter Three Cyber Security Insights 2026",
    url: "https://www.ncsc.govt.nz/insights-and-research/insights-reports/quarter-three-cyber-security-insights-2026/",
    published: "Covers July to September 2026",
    method: "Incidents affecting New Zealanders reported to and recorded by the NCSC.",
    grade: "Official reports",
  },
]

export const statSections: StatSection[] = [
  {
    id: "landscape",
    title: "How many small businesses New Zealand has",
    intro: "Most New Zealand businesses are small, and most have no employees at all. The latest count is Stats NZ's, at February 2026.",
    charts: [
      {
        id: "size-bands",
        kind: "columns",
        title: "NZ enterprises by number of employees, 2025",
        subtitle: "Most New Zealand businesses have no employees at all.",
        base: "617,334 enterprises in total. Stats NZ Business Demography data.",
        source: "mbie-factsheet",
        data: [
          { label: "None", value: 455730 },
          { label: "1–5", value: 101253 },
          { label: "6–19", value: 43068 },
          { label: "20–49", value: 11100 },
          { label: "50+", value: 6180 },
        ],
      },
    ],
    stats: [
      {
        figure: "620,150",
        text: "enterprises in New Zealand at February 2026, up 0.2% from February 2025. This is a provisional figure.",
        source: "statsnz-bd-2026",
      },
      {
        figure: "74%",
        text: "of New Zealand enterprises had no paid employees at February 2026.",
        source: "statsnz-bd-2026",
      },
      {
        figure: "161,560",
        text: "enterprises had one or more employees at February 2026, 0.2% fewer than a year earlier.",
        source: "statsnz-bd-2026",
      },
      {
        figure: "3,900",
        text: "more employees in Canterbury at February 2026 than a year earlier (up 1.2%). That was the biggest rise in the number of employees of any region.",
        source: "statsnz-bd-2026",
      },
      {
        figure: "1,590",
        text: "more business locations in Canterbury at February 2026 than a year earlier (up 1.9%). That was the biggest rise in the number of business locations of any region.",
        source: "statsnz-bd-2026",
      },
      {
        figure: "97.2%",
        text: "of all New Zealand enterprises are small businesses.",
        source: "mbie-factsheet",
      },
      {
        figure: "455,000+",
        text: "businesses in New Zealand are sole trader businesses, more than 73% of all businesses.",
        source: "mbie-factsheet",
      },
      {
        figure: "846,000+",
        text: "people are employed by small businesses.",
        source: "mbie-factsheet",
      },
    ],
  },
  {
    id: "websites",
    title: "Websites and online presence",
    intro: "Nearly half of NZ businesses still have no website, while customers rate a website as the most important way to engage with a business.",
    charts: [
      {
        id: "has-website",
        kind: "split",
        title: "Does the business have a website?",
        base: "750 NZ businesses, July to August 2025. The 53% is from InternetNZ's summary report; its media release gives 47% without a website.",
        source: "internetnz-summary",
        data: [
          { label: "Have a website", value: 53 },
          { label: "Don't have a website", value: 47, tone: "context" },
        ],
      },
      {
        id: "essential-tools",
        kind: "bars",
        title: "Digital tools businesses use and consider essential for selling or marketing",
        subtitle: "Selected tools. Businesses could choose more than one.",
        base: "2,350 NZ business owners and senior managers, October to November 2025.",
        source: "mbie-digital",
        data: [
          { label: "Social media", value: 48 },
          { label: "A website with no payment facility", value: 45 },
          { label: "Search engine optimisation (SEO)", value: 27 },
          { label: "Online advertising or targeting", value: 26 },
          { label: "A website with a payment facility", value: 17 },
          { label: "Digital marketing or social media management tools", value: 16 },
          { label: "Online booking or application system", value: 15 },
          { label: "None of these", value: 27, tone: "context" },
        ],
      },
    ],
    stats: [
      {
        figure: "53%",
        text: "of NZ businesses have a website, the same share as in InternetNZ's 2022 survey. That means 47% don't.",
        source: "internetnz-summary",
      },
      {
        figure: "Nearly 3 in 4",
        text: "consumers said a business or organisation's website is the most important tool for engagement.",
        source: "internetnz-release",
      },
      {
        figure: "Half vs a third",
        text: "Half of consumers see a website's main purpose as a way to buy products, but just over a third of businesses see it that way.",
        source: "internetnz",
      },
      {
        figure: "7 in 10",
        text: "businesses with a website use a .nz domain name.",
        source: "internetnz",
      },
      {
        figure: "74% / 62%",
        text: "of businesses and of consumers agree a .nz domain name is more trustworthy than other domains, such as .com.",
        source: "internetnz-release",
      },
      {
        figure: "45% / 17%",
        text: "of businesses use, and consider essential for selling or marketing, a website with no payment facility (45%) or a website that includes a payment facility (17%).",
        source: "mbie-digital",
      },
      {
        figure: "15%",
        text: "use, and consider essential for selling or marketing, an online booking or application system.",
        source: "mbie-digital",
      },
    ],
  },
  {
    id: "marketing",
    title: "Digital marketing and selling online",
    intro: "Social media is the most used marketing tool, and use of online advertising has grown since 2023. Many businesses still earn nothing online.",
    charts: [
      {
        id: "tools-2023-2025",
        kind: "compare",
        title: "Selling and marketing tools businesses use and consider essential, 2023 and 2025",
        subtitle: "MBIE gave these three as examples of tools more businesses use than in 2023.",
        base: "MBIE's 2023 survey compared with its survey of October to November 2025 (published May 2026).",
        source: "mbie-digital",
        series: ["2023 survey", "2025 survey"],
        unit: "%",
        max: 60,
        data: [
          { label: "Social media", a: 37, b: 48 },
          { label: "Online advertising or targeting", a: 18, b: 26 },
          { label: "Digital marketing tools", a: 12, b: 16 },
        ],
      },
      {
        id: "revenue-online",
        kind: "bars",
        title: "How much of their revenue businesses generate online",
        subtitle: "Selected answers.",
        base: "2,340 NZ business owners and senior managers, October to November 2025.",
        source: "mbie-digital",
        data: [
          { label: "None of it", value: 44 },
          { label: "Up to 10%", value: 16 },
          { label: "More than half", value: 16 },
        ],
      },
      {
        id: "digital-barriers",
        kind: "bars",
        title: "Why businesses don't use more digital and online tools",
        subtitle: "Selected reasons. Businesses could choose more than one.",
        base: "2,235 NZ business owners and senior managers, October to November 2025.",
        source: "mbie-digital",
        data: [
          { label: "The return isn't worth the cost", value: 25 },
          { label: "Can't afford it now", value: 22 },
          { label: "Lack of skills", value: 21 },
          { label: "It's difficult to choose the right tools", value: 21 },
          { label: "Concerns about information security or fraud", value: 16 },
          { label: "Don't know what tools are available", value: 13 },
          { label: "Poor connectivity or slow internet", value: 7 },
          { label: "None of the above", value: 24, tone: "context" },
        ],
      },
    ],
    stats: [
      {
        figure: "48%",
        text: "of businesses use social media for selling or marketing and consider it essential, up from 37% in 2023. It was the most common tool.",
        source: "mbie-digital",
      },
      {
        figure: "26%",
        text: "use, and consider essential, online advertising or targeting, up from 18% in 2023.",
        source: "mbie-digital",
      },
      {
        figure: "27%",
        text: "use, and consider essential, search engine optimisation (SEO). Another 27% use none of the listed digital selling or marketing tools.",
        source: "mbie-digital",
      },
      {
        figure: "16%",
        text: "use, and consider essential, digital marketing tools, up from 12% in 2023.",
        source: "mbie-digital",
      },
      {
        figure: "44%",
        text: "of businesses say none of their revenue is generated online. 16% say more than half of it is.",
        source: "mbie-digital",
      },
      {
        figure: "51%",
        text: "agree their business would benefit from using more digital and online tools. 16% disagree.",
        source: "mbie-digital",
      },
      {
        figure: "27% / 25%",
        text: "Of businesses that agreed they'd benefit from more digital tools, the tools most often named as beneficial were SEO (27%) and online advertising or targeting (25%), then a website with payments (18%) and a digital marketing or social media management tool (18%).",
        source: "mbie-digital",
      },
      {
        figure: "25%",
        text: "say the return isn't worth the cost, the most common answer when asked what stops them using more digital tools. Next: can't afford it now (22%), lack of skills (21%) and hard to choose the right tools (21%).",
        source: "mbie-digital",
      },
    ],
  },
  {
    id: "ai",
    title: "AI use in NZ businesses",
    intro: "Figures on AI use vary a lot between surveys because they ask different businesses different questions. Check which businesses each one covers before quoting it.",
    charts: [
      {
        id: "ai-adoption",
        kind: "split",
        title: "AI adoption in NZ businesses with 6 or more staff, 2026",
        base: "9,900 businesses with 6 or more employees, June to July 2026.",
        source: "sobo-ai",
        data: [
          { label: "Using AI", value: 52 },
          { label: "Planning to use AI", value: 18 },
          { label: "Not adopting AI", value: 30, tone: "context" },
        ],
      },
      {
        id: "ai-by-size",
        kind: "bars",
        title: "SMEs proactively using AI, by number of employees, 2026",
        base: "MYOB Business Monitor 2026 (vendor survey; sample size not published).",
        source: "myob",
        data: [
          { label: "1 to 5 employees", value: 30 },
          { label: "All SMEs", value: 36 },
          { label: "20 or more employees", value: 64 },
        ],
      },
      {
        id: "ai-barriers",
        kind: "bars",
        title: "Barriers to adopting AI",
        subtitle: "Businesses could choose more than one.",
        base: "Businesses with 6 or more employees, June to July 2026.",
        source: "sobo-ai",
        data: [
          { label: "Lack of skills, knowledge or training", value: 44 },
          { label: "Security concerns", value: 28 },
          { label: "Ethical concerns and safety", value: 20 },
          { label: "High costs", value: 17 },
          { label: "Not convinced by the technology", value: 13 },
          { label: "Other barriers", value: 7 },
          { label: "Government regulation", value: 4 },
          { label: "Don't know", value: 11, tone: "context" },
          { label: "No barriers", value: 25, tone: "context" },
        ],
      },
      {
        id: "ai-outcomes",
        kind: "bars",
        title: "What AI-using businesses say AI achieved",
        subtitle: "Businesses could choose more than one.",
        base: "6,020 AI-using businesses with 6 or more employees, June to July 2026.",
        source: "sobo-ai",
        data: [
          { label: "Faster access to accurate data for decisions", value: 68 },
          { label: "Better resource optimisation and productivity", value: 52 },
          { label: "Improved employee experience or engagement", value: 45 },
          { label: "Improved customer experience or engagement", value: 39 },
          { label: "Better engagement with and response to marketing", value: 36 },
          { label: "Improved quality control", value: 33 },
          { label: "More agile product and service innovation", value: 32 },
          { label: "Increased revenue, profit or cashflow", value: 21 },
          { label: "Stronger security, data protection and fraud detection", value: 18 },
          { label: "More effective supply chain and supplier management", value: 17 },
        ],
      },
    ],
    stats: [
      {
        figure: "52%",
        text: "of businesses with 6 or more employees use AI, and a further 18% plan to. 30% are not adopting it.",
        source: "sobo-ai",
      },
      {
        figure: "44%",
        text: "of businesses name a lack of skills, knowledge or training as a barrier to AI, the top barrier. Security concerns follow at 28%. 25% report no barriers.",
        source: "sobo-ai",
      },
      {
        figure: "57%",
        text: "of businesses using or planning to use AI describe their AI knowledge as beginner or novice. 7% say advanced or expert.",
        source: "sobo-ai",
      },
      {
        figure: "68% vs 21%",
        text: "of AI-using businesses report faster access to accurate data for decisions (68%). Only 21% report increased revenue, profit or cashflow.",
        source: "sobo-ai",
      },
      {
        figure: "88%",
        text: "of AI-using businesses say AI had no effect on their overall employment.",
        source: "sobo-ai",
      },
      {
        figure: "30%",
        text: "of SMEs with one to five employees are proactively using AI, against 64% of those with 20 or more and 36% of SMEs overall (up from 32% in 2025).",
        source: "myob",
      },
      {
        figure: "68%",
        text: "of businesses told InternetNZ they are using AI, in a survey of businesses of all sizes.",
        source: "internetnz-summary",
      },
    ],
    note: "Stats NZ's survey covers businesses with 6 or more staff only. MYOB's is a vendor survey without a published method. For micro businesses, MYOB's 30% is the only size-specific figure we found. MBIE's digital capability survey also reports AI use, but we couldn't confirm its figure against the report's chart, so it isn't listed.",
  },
  {
    id: "shopping",
    title: "How Kiwis shop online",
    intro: "Online shopping is growing faster than in-store spending, and most online spending goes to New Zealand retailers.",
    charts: [
      {
        id: "online-share",
        kind: "coins",
        title: "How much retail spending is online, 2025",
        source: "nzpost",
        of: 4,
        filled: 1,
        display: "Almost 1 in 4",
        label: "dollars of total retail spend is now online.",
      },
      {
        id: "nz-retailers",
        kind: "split",
        title: "Where Kiwis' online spending went, 2025",
        source: "nzpost",
        data: [
          { label: "New Zealand retailers", value: 79.6 },
          { label: "The rest", value: 20.4, tone: "context", hideValue: true },
        ],
      },
    ],
    stats: [
      {
        figure: "Almost 1 in 4",
        text: "dollars of total retail spend is now online (2025).",
        source: "nzpost",
      },
      {
        figure: "6% vs 2%",
        text: "Online transactions grew 6% in 2025 compared with 2024 (nearly six million more), outstripping a 2% rise in traditional in-store spending.",
        source: "nzpost",
      },
      {
        figure: "79.6%",
        text: "of all online spending went to New Zealand retailers.",
        source: "nzpost",
      },
      {
        figure: "$120",
        text: "was the average online transaction value, up 4%.",
        source: "nzpost",
      },
    ],
  },
  {
    id: "security",
    title: "Online security",
    intro: "Reports of cyber incidents and losses rose sharply in the third quarter of 2026, led by phishing.",
    charts: [
      {
        id: "ncsc-reports",
        kind: "change",
        title: "Incident reports to the NCSC, 2026",
        source: "ncsc",
        from: { label: "Apr to Jun", value: 1129, display: "1,129" },
        to: { label: "Jul to Sep", value: 1694, display: "1,694" },
      },
      {
        id: "ncsc-loss",
        kind: "change",
        title: "Direct financial loss reported to the NCSC, 2026",
        source: "ncsc",
        from: { label: "Apr to Jun", value: 2.7, display: "$2.7 million" },
        to: { label: "Jul to Sep", value: 5.9, display: "$5.9 million" },
      },
    ],
    stats: [
      {
        figure: "1,694",
        text: "incident reports were made to the NCSC from July to September 2026, up 50% from 1,129 the quarter before.",
        source: "ncsc",
      },
      {
        figure: "$5.9 million",
        text: "in direct financial loss was reported in the same quarter, up 118% from $2.7 million.",
        source: "ncsc",
      },
      {
        figure: "511",
        text: "phishing and credential harvesting incidents, the most common category, up 56%.",
        source: "ncsc",
      },
    ],
  },
]

/** Things reporters often ask about that we couldn't find a reliable NZ figure for. */
export const statGaps: string[] = [
  "How quickly NZ small businesses reply to enquiries, calls or online messages.",
  "What share of NZ small business websites work well on phones, or load quickly.",
  "How many sole traders have a website. InternetNZ's 2025 research page says four in 10 and its media release says one in four, so we've left it out.",
  "AI use among NZ businesses with 1 to 5 staff from an official survey. Stats NZ's survey starts at 6 staff.",
]

/**
 * Change log shown on the page, newest first. Add an entry only when figures or sources change,
 * and move UPDATED / UPDATED_ISO to that date at the same time. Never change dates without a
 * real content change (docs/seo/CONTENT_STANDARDS.md).
 */
export const statUpdates: { iso: string; date: string; text: string }[] = [
  {
    iso: "2026-12-18",
    date: "18 December 2026",
    text: "First published, including Stats NZ's business counts at February 2026 (released 30 October 2026) and the Survey of Business Operations 2026 AI results (released 26 November 2026).",
  },
]

export const nzStatsPage = {
  meta: {
    title: "NZ small business statistics 2026: websites, digital and AI",
    description:
      "Sourced statistics on NZ small businesses online: websites, digital marketing, AI use, online shopping and cyber security, each linked to its original source.",
  },
  label: "NZ statistics",
  h1: "NZ small business statistics: websites, digital marketing and AI",
  lead: "Figures on how New Zealand small businesses work online, gathered from official statistics and published surveys. Each one is quoted as its source reports it, with a link to the source and its date.",
  howToCite:
    "Please cite the original source linked beside each figure. If this page helped you find it, a link to scalr.co.nz/nz-small-business-statistics is appreciated.",
  method:
    "Compiled by Karan at Scalr, a Christchurch web design and digital marketing studio, with help from AI research tools. Every figure was checked against its original source before publishing. We use official and representative surveys first, and label vendor surveys as such. Spotted an error or a newer figure? Email karan@scalr.co.nz.",
} as const
