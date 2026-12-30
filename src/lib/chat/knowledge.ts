/**
 * What the site chat assistant is allowed to know: the public site copy, flattened to text.
 *
 * Built from the same content modules the pages render, so the assistant stays in step with the
 * site. Only public copy goes in, nothing private. The only prices are the render packs', read from
 * the packs on /renders.
 */
import * as aboutContent from "@/content/v4/about"
import { faqs } from "@/content/v4/faq"
import { interactive3d, rendersInteractive } from "@/content/v4/interactive-3d"
import * as engine from "@/content/v4/engine"
import { about, engage, hero, howItWorks, services, team, tools } from "@/content/v4/home"
import { projects } from "@/content/v4/projects"
import { rendersFaq, rendersPacks, rendersSteps, rendersUpload } from "@/content/v4/renders"
import { servicePages } from "@/content/v4/service-pages"
import { v4Contact, v4Routes } from "@/content/v4/site"
import { startPage, startQuestions, wins } from "@/content/v4/start"
import { career, strengths, strengthsSection } from "@/content/v4/strengths"
import { getBlogCards } from "@/content/v4/articles"
import { show3d } from "@/lib/v4/flags"

/** Keys whose values are layout, media or plumbing rather than copy. */
const SKIP = new Set([
  "href",
  "src",
  "url",
  "alt",
  "id",
  "icon",
  "tone",
  "slug",
  "image",
  "images",
  "poster",
  "video",
  "width",
  "height",
  "source",
  "quoteId",
  "featuredId",
  "restIds",
  "external",
  "color",
  "className",
])

function flatten(value: unknown, out: string[], depth = 0): void {
  if (depth > 8 || value == null) return
  if (typeof value === "string") {
    const s = value.replace(/\s+/g, " ").trim()
    if (s.length > 1 && !/^(\/|#|https?:|mailto:|tel:)/.test(s)) out.push(s)
    return
  }
  if (typeof value === "number") return
  if (Array.isArray(value)) {
    for (const v of value) flatten(v, out, depth + 1)
    return
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (!SKIP.has(k)) flatten(v, out, depth + 1)
    }
  }
}

function section(title: string, ...values: unknown[]): string {
  const out: string[] = []
  for (const v of values) flatten(v, out)
  // Drop exact repeats (labels often recur).
  const seen = new Set<string>()
  const lines = out.filter((l) => (seen.has(l) ? false : (seen.add(l), true)))
  return `## ${title}\n${lines.map((l) => `- ${l}`).join("\n")}`
}

const qa = (items: readonly { question: string; answer: string }[]) => items.map((f) => `Q: ${f.question} A: ${f.answer}`)

/** One line per pack, so a price can't come loose from its pack. */
const renderPackLines = () =>
  rendersPacks.packs.map((p) => `${p.name} pack: ${p.price}. For ${p.for.charAt(0).toLowerCase()}${p.for.slice(1)}. Includes: ${p.includes.join("; ")}.`)

/** The two services visitors ask about most, from their own pages. */
const serviceSection = (slug: "web-design-christchurch" | "google-ads-christchurch") => {
  const p = servicePages[slug]
  return section(`${p.serviceType} (page ${p.path})`, p.header.lead, p.glance.map((g) => `${g.label}: ${g.value}`), p.steps, qa(p.faq.items))
}

let cached: { text: string; builtFor: string } | null = null

/** The knowledge text. Rebuilt once a day so newly published articles are included. */
export function getSiteKnowledge(): string {
  const today = new Date().toISOString().slice(0, 10)
  if (cached?.builtFor === today) return cached.text

  const articles = getBlogCards()
    .map((c) => `- "${c.title}": https://www.scalr.co.nz${c.href}`)
    .join("\n")

  const text = [
    section("Home page", hero, about.intro, tools, services, howItWorks, engage, team),
    serviceSection("web-design-christchurch"),
    serviceSection("google-ads-christchurch"),
    section(
      `Off-plan renders for builders and developers (page ${v4Routes.aiRenders}, prices compared on ${v4Routes.renderCost}, terms on ${v4Routes.renderTerms})`,
      renderPackLines(),
      rendersPacks.footnote,
      rendersSteps.steps.map((s) => `${s.title}: ${s.body}`),
      `Files that can be uploaded: ${rendersUpload.acceptLabel}`,
      rendersFaq.items.map((f) => `Q: ${f.q} A: ${f.a}`)
    ),
    section("Monthly support (page /monthly-support)", ...Object.values(engine)),
    show3d ? section(`Interactive 3D homes for builders and developers (page ${v4Routes.interactive3d})`, rendersInteractive, interactive3d) : "",
    section("Frequently asked questions", qa(faqs)),
    section("About Karan and Scalr (page /about)", ...Object.values(aboutContent), strengthsSection, strengths, career),
    section(
      "Common problems small businesses bring, and the usual first wins (from the Start here questionnaire)",
      startPage,
      startQuestions,
      wins
    ),
    section(
      "Past projects (page /work)",
      projects.map((p) => ({ ...p, images: undefined }))
    ),
    `## Contact and next steps
- Book a free 30-minute intro call by video: ${v4Contact.bookingLink}
- Renders: upload plans to start a job: https://www.scalr.co.nz${v4Routes.aiRenders}#upload
- AI for admin or monthly support: the Start here questionnaire (4 minutes, suggests likely first jobs straight away): https://www.scalr.co.nz${v4Routes.start}
- Send a message: https://www.scalr.co.nz${v4Routes.contact}
- Email: ${v4Contact.email}
- Based in ${v4Contact.location}, working remotely across New Zealand and beyond`,
    articles ? `## Published articles\n${articles}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")

  cached = { text, builtFor: today }
  return text
}
