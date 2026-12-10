# Article template

> **Read [`CONTENT_STANDARDS.md`](./CONTENT_STANDARDS.md) first.** Its rules (Karan's input, brief,
> independent fact-check, draft-until-approved) override anything here.

How to add an article to the Scalr site. Written for people and for the weekly content routine.
The plan of what to write next lives in [`content-plan.md`](./content-plan.md).

## How the pipeline works

1. Create `content/articles/<slug>.md` (file name = slug; files starting with `_` are ignored).
2. Fill in the frontmatter below and write the body in Markdown.
3. With `status: published` the article automatically:
   - appears first-in-date-order on `/blog` and in the home page articles section,
   - gets a static page at `/blog/<slug>`,
   - outputs `Article`, `FAQPage` (from `faq`) and `BreadcrumbList` JSON-LD, a canonical URL
     and OpenGraph/Twitter tags.
4. `status: draft` files are validated but never rendered. Use them for work in progress.
5. Run `npx next build` (or open the page in `npx next dev`). The loader
   (`src/lib/v3/articles.ts`) throws a clear error for a bad date, a description over 155
   characters, a non-kebab-case slug, a duplicate slug or a malformed `faq`.
6. Update the brief's status in `content-plan.md` and open a DRAFT PR for Karan to review.
   New articles stay `status: draft` until Karan approves them.

Template sample articles (`placeholder: true` in `src/content/v3/articles.ts`) fill the
2-column grid until there are six real articles, then drop out on their own.

## Frontmatter

```yaml
---
title: "Plain question or promise, ≤ 60 characters"
slug: kebab-case-slug-with-keyword
description: "One or two sentences for search results and social cards. 155 characters or fewer."
date: 2026-12-06          # first published (yyyy-mm-dd)
updated: 2026-12-06       # last meaningful update (yyyy-mm-dd)
author: "Karan — Scalr"
category: "AI consulting"  # short label shown on cards (e.g. AI consulting, AI for business, AI tools)
targetKeyword: "ai consultant"
secondaryKeywords:
  - ai consulting
  - ai consultant nz
cover: /v3/articlespage-building-brand.jpg   # path under /public; 1200px+ wide, landscape
coverAlt: "Describe what is in the picture, not the article"
faq:                       # 3–5 real questions people ask; answers 1–4 sentences, plain text
  - q: "Question?"
    a: "Answer."
status: draft              # draft | published
placeholder: false         # true only for template/sample content (never indexed, no JSON-LD)
---
```

## Body structure

- No H1 in the body: the title is the page H1. Use `##` for sections and `###` for sub-points.
- Open with 1–2 short paragraphs that answer the reader's question directly.
- 4–7 `##` sections. Use lists and short tables where they genuinely help scanning.
- Do not repeat the FAQ in the body; the page renders the frontmatter FAQ under the article.
- End with a short section that links to the relevant service page and the single CTA.

## Writing rules (from the content plan)

- **NZ English**: organise, colour, programme, licence (noun); "Kiwi" businesses; NZ dates (6 December 2026).
- **Length**: as long as the answer needs and no longer. Never write to a word count.
- **Sources inline**: every statistic links to its source in the sentence that uses it, e.g.
  `[52% of NZ businesses use AI](https://www.mbie.govt.nz/...)`. Prefer independent and official
  sources (MBIE, Stats NZ, OECD, central banks, the Privacy Commissioner). Mark vendor research
  as such ("Xero's research on its own customers…"). If a figure is secondary-only or conflicts
  with another source, leave it out or say so.
- **No invented clients, results, quotes or testimonials.** No "one of our clients saved…" until
  there is a real, signed-off case study with measured numbers.
- **No guarantees**: no promised hours, dollars or rankings. Use "typically", "research suggests",
  "we'll measure".
- **No claimed partnerships or certifications** (Anthropic, OpenAI, Microsoft, Google) unless held.
- **Privacy**: when an article touches customer data, reference the Privacy Act 2020 and the
  Privacy Commissioner's AI guidance, and keep "a person reviews the output" in every workflow.
- **Voice**: plain, expert, honest. Short sentences. Explain jargon the first time.
- **Positioning**: Scalr is a founder-led, hands-on AI consultancy in Christchurch working with
  Canterbury and New Zealand small businesses. Say what we do; don't oversell.

## Links

- **Internal**: link to the relevant service (`/#services` or `/monthly-support`) where it
  genuinely helps the reader, and to 1–2 related articles at `/blog/<slug>`.
- **CTA (exactly one, helpful not pushy)**: the free 30-minute intro call, linking to `/contact`,
  in the final section.
- **How (AI disclosure)**: end with one honest line on where AI tools helped and that Karan
  reviewed and checked everything.
- **External links** open in a new tab with `rel="noopener noreferrer"` automatically.

## Images

Use a landscape image from `public/v4/` (or add one) at least 1200px wide. Write `coverAlt` as a
description of the picture. Current covers are Luxina template images and are placeholders until
Scalr has its own photography.

## Before publishing checklist

- [ ] Brief in `docs/seo/briefs/<slug>.md`; Karan's original input is in the article
- [ ] Independent fact-check saved in `docs/seo/fact-checks/<slug>.md`, nothing unsupported left
- [ ] Self-assessment from CONTENT_STANDARDS.md rule 1 answered in the PR
- [ ] Title ≤ 60 characters, descriptive, not exaggerated; description ≤ 155 characters
- [ ] Every statistic has an inline source link; no flagged/conflicting figures presented as fact
- [ ] Helpful internal links; one CTA to `/contact`; AI-use line at the end
- [ ] FAQ has 3–5 questions; answers are plain text
- [ ] Read aloud once for tone
- [ ] `status: draft` until Karan approves; then `published`, `placeholder: false`
