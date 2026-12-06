/**
 * /v4/blog and /v4/blog/[slug] page copy (STORCK Blog + blog post). Articles themselves come
 * from content/articles/*.md via articles.ts.
 */
import { v4Contact, v4Routes, type NavLink } from "./site"

export const blogPage = {
  meta: {
    title: "Blog — practical AI notes for NZ small businesses",
    description:
      "Plain-English guides on AI for New Zealand small businesses: where to start, what an AI consultant does, and using Claude at work.",
  },
  intro: {
    label: "Blog",
    title: "Practical notes on AI for New Zealand small businesses — tested, sourced and jargon-free.",
  },
  /** STORCK “Book an intro call / (212) 555-0147”. */
  call: { eyebrow: "Book an intro call", label: v4Contact.phone, href: v4Contact.tel },
  filterLabel: "Filter articles by topic",
  allLabel: "All",
  giant: "Articles",
  gridTitle: "All articles",
} as const

export const postPage = {
  back: { label: "Back to blog", href: v4Routes.blog } satisfies NavLink,
  readingSuffix: "min read",
  author: { name: "Karan", role: "Founder, Scalr", avatar: "/v3/brand/karan.jpg" },
  updatedLabel: "Updated",
  faqTitle: "Frequently asked questions",
  related: "More articles",
  allArticles: "All articles",
  relatedTitle: "More articles",
} as const

/**
 * The markdown articles link to v3 routes. On v4 they point at the v4 equivalents so readers
 * stay in this version (no v4 AI-consulting page yet: that goes to the home services section).
 */
export const articleLinkMap: [RegExp, string][] = [
  [/href="\/v3\/article\/([a-z0-9-]+)"/g, `href="${v4Routes.blog}/$1"`],
  [/href="\/v3\/article"/g, `href="${v4Routes.blog}"`],
  [/href="\/v3\/contact"/g, `href="${v4Routes.contact}"`],
  [/href="\/v3\/ai-consulting"/g, `href="${v4Routes.services}"`],
  [/href="\/v3\/?"/g, `href="${v4Routes.home}"`],
]
