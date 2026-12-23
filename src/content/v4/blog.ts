/**
 * /v4/blog and /v4/blog/[slug] page copy (STORCK Blog + blog post). Articles themselves come
 * from content/articles/*.md via articles.ts.
 */
import { v4Contact, v4Routes, type NavLink } from "./site"

export const blogPage = {
  meta: {
    title: "Practical AI guides for NZ small businesses | Scalr",
    description:
      "Plain-English guides on AI for New Zealand small businesses: missed calls, the admin worth handing over first and what to check before you start.",
  },
  intro: {
    label: "Blog",
    title: "Practical notes on AI for New Zealand small businesses — tested, sourced and jargon-free.",
  },
  /** STORCK “Book an intro call / (212) 555-0147”. */
  call: { eyebrow: "Prefer to call?", label: v4Contact.phone, href: v4Contact.tel },
  filterLabel: "Filter articles by topic",
  allLabel: "All",
  giant: "Articles",
  gridTitle: "All articles",
  stats: { eyebrow: "Looking for numbers?", label: "NZ small business statistics", href: v4Routes.nzStats },
  empty: {
    title: "New articles are on the way",
    body: "Each one is written from my own client work, fact-checked against its sources and read by me before it goes up. In the meantime, the quickest way to get an answer is a free 30-minute intro call.",
    cta: { label: "Find your first wins", href: "/start" },
  },
} as const

export const postPage = {
  back: { label: "Back to blog", href: v4Routes.blog } satisfies NavLink,
  readingSuffix: "min read",
  author: { name: "Karan", role: "Founder, Scalr" },
  updatedLabel: "Updated",
  faqTitle: "Frequently asked questions",
  related: "More articles",
  allArticles: "All articles",
  relatedTitle: "More articles",
} as const

/**
 * The markdown articles link to v3 routes. On v4 they point at the v4 equivalents so readers
 * stay in this version (v3's AI-consulting page maps to the services section on the v4 home page).
 */
export const articleLinkMap: [RegExp, string][] = [
  [/href="\/v3\/article\/([a-z0-9-]+)"/g, `href="${v4Routes.blog}/$1"`],
  [/href="\/v3\/article"/g, `href="${v4Routes.blog}"`],
  [/href="\/v3\/contact"/g, `href="${v4Routes.contact}"`],
  [/href="\/v3\/ai-consulting"/g, `href="${v4Routes.home}#services"`],
  [/href="\/v3\/?"/g, `href="${v4Routes.home}"`],
]
