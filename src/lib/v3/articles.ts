/**
 * Article pipeline (v3). Server-only: reads `content/articles/*.md` at build time.
 *
 * Each file = YAML frontmatter (see docs/seo/ARTICLE_TEMPLATE.md) + a markdown body.
 * Drop a new `.md` file in `content/articles/` with `status: published` and it appears on
 * /v3/article, gets a static page at /v3/article/<slug>, and is fed to the home page.
 * `status: draft` files are parsed (and validated) but never rendered.
 */
import fs from "node:fs"
import path from "node:path"

import matter from "gray-matter"
import { Marked, type Tokens } from "marked"

import type { Article } from "@/content/v3/articles"

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles")
const ARTICLES_ROUTE = "/v3/article"

export type ArticleFaq = { q: string; a: string }

export type ArticleFrontmatter = {
  title: string
  slug: string
  /** Meta description, ≤155 characters. */
  description: string
  /** ISO date (yyyy-mm-dd) first published. */
  date: string
  /** ISO date (yyyy-mm-dd) last meaningfully updated. */
  updated: string
  author: string
  category: string
  targetKeyword: string
  secondaryKeywords: string[]
  /** Path under /public, e.g. `/v3/articlespage-building-brand.jpg`. */
  cover: string
  coverAlt: string
  faq: ArticleFaq[]
  status: "published" | "draft"
  /** Template/sample content — never in structured data, never indexed. */
  placeholder: boolean
}

export type ArticleHeading = { id: string; text: string; depth: number }

export type MarkdownArticle = ArticleFrontmatter & {
  /** Rendered body HTML (trusted: authored in this repo). */
  html: string
  headings: ArticleHeading[]
  wordCount: number
  readingMinutes: number
  href: string
}

/* ─── Validation ───────────────────────────────────────────── */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function toIsoDate(value: unknown): string {
  // YAML parses bare dates into Date objects.
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value ?? "")
}

function fail(file: string, message: string): never {
  throw new Error(`[articles] ${file}: ${message}`)
}

function parseFrontmatter(file: string, data: Record<string, unknown>): ArticleFrontmatter {
  const str = (key: string, required = true): string => {
    const value = data[key]
    if (typeof value !== "string" || (required && !value.trim())) fail(file, `"${key}" must be a non-empty string`)
    return value.trim()
  }

  const date = toIsoDate(data.date)
  const updated = toIsoDate(data.updated ?? data.date)
  if (!ISO_DATE.test(date)) fail(file, `"date" must be yyyy-mm-dd`)
  if (!ISO_DATE.test(updated)) fail(file, `"updated" must be yyyy-mm-dd`)

  const description = str("description")
  if (description.length > 155) fail(file, `"description" is ${description.length} chars (max 155)`)

  const slug = str("slug")
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(file, `"slug" must be kebab-case`)

  const status = str("status")
  if (status !== "published" && status !== "draft") fail(file, `"status" must be published or draft`)

  const cover = str("cover")
  if (!cover.startsWith("/")) fail(file, `"cover" must be a path under /public (starting with "/")`)

  const faqRaw = data.faq ?? []
  if (!Array.isArray(faqRaw)) fail(file, `"faq" must be a list of { q, a }`)
  const faq = faqRaw.map((item, i) => {
    const q = (item as ArticleFaq)?.q
    const a = (item as ArticleFaq)?.a
    if (typeof q !== "string" || typeof a !== "string") fail(file, `faq[${i}] needs "q" and "a"`)
    return { q: q.trim(), a: a.trim() }
  })

  const secondary = data.secondaryKeywords ?? []
  if (!Array.isArray(secondary)) fail(file, `"secondaryKeywords" must be a list`)

  return {
    title: str("title"),
    slug,
    description,
    date,
    updated,
    author: str("author"),
    category: str("category"),
    targetKeyword: str("targetKeyword"),
    secondaryKeywords: secondary.map(String),
    cover,
    coverAlt: str("coverAlt", false),
    faq,
    status,
    placeholder: data.placeholder === true,
  }
}

/* ─── Markdown → HTML ──────────────────────────────────────── */

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;|&#\d+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href)
}

/** Pixel size of a PNG under /public (from its IHDR header), so in-article images reserve space. */
function publicImageSize(src: string): { width: number; height: number } | undefined {
  if (!src.startsWith("/") || !src.toLowerCase().endsWith(".png")) return undefined
  try {
    const fd = fs.openSync(path.join(process.cwd(), "public", src), "r")
    const buf = Buffer.alloc(24)
    fs.readSync(fd, buf, 0, 24, 0)
    fs.closeSync(fd)
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  } catch {
    return undefined
  }
}

const escapeAttr = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/** A markdown image on its own line becomes a figure; the title (if any) is its caption. */
function figure(token: Tokens.Image): string {
  const size = publicImageSize(token.href)
  const dims = size ? ` width="${size.width}" height="${size.height}"` : ""
  const caption = token.title ? `<figcaption>${escapeAttr(token.title)}</figcaption>` : ""
  return `<figure class="lx-prose__figure"><img src="${escapeAttr(token.href)}" alt="${escapeAttr(token.text)}"${dims} loading="lazy" decoding="async" />${caption}</figure>\n`
}

function renderMarkdown(source: string): { html: string; headings: ArticleHeading[] } {
  const headings: ArticleHeading[] = []
  const used = new Map<string, number>()

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens)
        let id = slugify(inner) || "section"
        const seen = used.get(id) ?? 0
        used.set(id, seen + 1)
        if (seen) id = `${id}-${seen}`
        headings.push({ id, text: inner.replace(/<[^>]+>/g, ""), depth })
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`
      },
      link({ href, title, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens)
        const titleAttr = title ? ` title="${title}"` : ""
        if (isExternal(href)) {
          return `<a href="${href}"${titleAttr} target="_blank" rel="noopener noreferrer">${inner}<span class="sr-only"> (opens in a new tab)</span></a>`
        }
        return `<a href="${href}"${titleAttr}>${inner}</a>`
      },
      paragraph({ tokens }: Tokens.Paragraph) {
        const only = tokens.filter((t) => !(t.type === "text" && !t.raw.trim()))
        if (only.length === 1 && only[0].type === "image") return figure(only[0] as Tokens.Image)
        return `<p>${this.parser.parseInline(tokens)}</p>\n`
      },
      table(token: Tokens.Table) {
        // Wide tables scroll inside their own box instead of the page.
        const head = token.header.map((cell) => this.tablecell(cell)).join("")
        const body = token.rows.map((row) => `<tr>${row.map((cell) => this.tablecell(cell)).join("")}</tr>`).join("\n")
        return `<div class="lx-prose__table" role="region" aria-label="Table" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`
      },
    },
  })

  const html = marked.parse(source, { async: false }) as string
  return { html, headings }
}

function countWords(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|-]/g, " ")
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

/* ─── Loading ──────────────────────────────────────────────── */

function loadFile(file: string): MarkdownArticle {
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")
  const { data, content } = matter(raw)
  const front = parseFrontmatter(file, data)
  const { html, headings } = renderMarkdown(content)
  const wordCount = countWords(content)
  return {
    ...front,
    html,
    headings,
    wordCount,
    readingMinutes: Math.max(1, Math.round(wordCount / 230)),
    href: `${ARTICLES_ROUTE}/${front.slug}`,
  }
}

let cache: MarkdownArticle[] | null = null

/** Every article file (drafts included), newest first. Cached in production builds. */
function loadAll(): MarkdownArticle[] {
  if (cache && process.env.NODE_ENV === "production") return cache
  const files = fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    : []
  const all = files.map(loadFile)
  const slugs = new Set<string>()
  for (const a of all) {
    if (slugs.has(a.slug)) throw new Error(`[articles] duplicate slug "${a.slug}"`)
    slugs.add(a.slug)
  }
  all.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)))
  cache = all
  return all
}

/** Today's date in New Zealand as "yyyy-mm-dd" (en-CA formats dates that way). */
function todayInNz(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" }).format(new Date())
}

/**
 * Published markdown articles whose date has arrived (NZ time), newest first. An approved
 * article can be given a future date and goes live on that day without a new deploy: the
 * pages that list articles revalidate hourly (see `export const revalidate` on them).
 */
export function getPublishedArticles(): MarkdownArticle[] {
  const today = todayInNz()
  return loadAll().filter((a) => a.status === "published" && a.date <= today)
}

export function getPublishedArticle(slug: string): MarkdownArticle | undefined {
  return getPublishedArticles().find((a) => a.slug === slug)
}

/** Card shape shared with the Luxina article cards (home + /v3/article). */
export function toArticleCard(a: MarkdownArticle): Article {
  return {
    slug: a.slug,
    title: a.title,
    category: a.category,
    date: a.date,
    href: a.href,
    // Cards render the image with `fill`; width/height are nominal (only used as hints).
    image: { src: a.cover, alt: a.coverAlt, width: 1800, height: 1200 },
    placeholder: a.placeholder,
  }
}

