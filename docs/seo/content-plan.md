# Scalr — SEO & discoverability content plan

> **Rules: [`CONTENT_STANDARDS.md`](./CONTENT_STANDARDS.md)** (people-first, max one a week, Karan's
> original input, brief, independent fact-check, Karan approves before publishing). Keyword data
> below helps choose topics; it never decides them on its own.

Topic ideas for the article pipeline. The weekly routine improves existing articles first, then
proposes the next topic with questions for Karan; it drafts only after he has answered.
Keyword data: OpenSEO project "Scalr" (scalr.co.nz, market New Zealand), pulled 2026-12-06.

## What the data says

| Cluster | Best keywords (NZ, monthly searches · difficulty · CPC NZ$) | Read |
|---|---|---|
| **AI consulting** (priority 1) | ai consultant 140 · KD 3 · $15.04 — ai consulting 140 · KD 3 · $15.04 — ai consultant nz 40 · $18.74 — ai automation nz 40 — ai agency nz 40 — ai training nz 70 — chatgpt for business 70 · KD 40 | Commercial intent, almost no competition. Win this nationally, and own "Christchurch" + "Canterbury" variants. |
| **AI how-to / tools** (top of funnel) | anthropic ai 590 · KD 0 — how to use ai 260 · KD 21 — best ai tools 170 · KD 39 — ai for business 140 · KD 45 · $48.60 | Informational articles that earn trust and links; each links to the AI consulting page. |
| **Local web** (priority 2) | website design christchurch 880 · KD 18 — web designer christchurch 390 · KD 25 — web design christchurch 210 · KD 0 — digital marketing christchurch 320 · KD 33 | Biggest local pool. One strong local service page + 2–3 supporting articles. |
| **Google Ads / email** | google ads for small business 30 · $57 — google ads agency nz 30 — email templates 170 | Low NZ volume; support with 1–2 articles each, mainly for conversions, not traffic. |
| **Webflow (remote work)** | webflow developer nz 10 — webflow vs wordpress 30 | Too small in NZ search. Remote/agency work comes from platforms and outreach (see `docs/growth/plan.md`), not NZ SEO. |

Noted, not pursued: "seo christchurch" (720 · KD 2 · $40) — high value, but SEO isn't a Scalr service. Revisit if that changes.

## Pages to own (build once, keep improving)

1. `/ai-consulting` — target: ai consultant / ai consulting / ai consultant nz. (Built in the v3 site.)
2. `/ai-consulting/christchurch` — local landing: "AI consultant Christchurch & Canterbury". On-site workshops, local proof.
3. `/web-design-christchurch` — target: website design christchurch / web designer christchurch (Webflow as the how, not the headline).

## Article briefs (the pipeline works top to bottom)

Each brief: target keyword · intent · angle · must include · internal links · CTA.
Template + frontmatter: `docs/seo/ARTICLE_TEMPLATE.md` (articles live in `content/articles/*.md`).
Rules for every article: NZ English; cite sources inline with links; no invented clients, results or quotes;
no guaranteed outcomes; no word-count targets; one helpful CTA (the free intro call);
title ≤ 60 chars, meta description ≤ 155 chars; FAQ block with 3–5 Q&As (also as FAQPage JSON-LD).

1. **What does an AI consultant do for a small business? (NZ guide)** — status: drafted (awaiting Karan's review) · file: `content/articles/ai-consultant-small-business-nz.md`
   kw: ai consultant, ai consulting, ai consultant services · commercial · Angle: plain-English breakdown of audit → automation → assistants → training, with realistic timelines and how to judge a consultant. Include MBIE 2025 "4 in 10 don't know where to start". Links: /ai-consulting. CTA: audit call.
2. **How NZ small businesses are using AI in 2026 (and where to start)** — status: drafted (awaiting Karan's review) · file: `content/articles/how-nz-small-businesses-use-ai.md`
   kw: ai for business, ai for small business, ai automation nz · informational→commercial · Angle: MBIE/Stats NZ 52% adoption, Xero 61% / 79% self-taught; 10 concrete use cases by industry. Links: /ai-consulting, article 1.
3. **Anthropic's Claude for business: a practical guide for Kiwi teams** — status: drafted (awaiting Karan's review) · file: `content/articles/anthropic-claude-for-business-nz.md`
   kw: anthropic ai, claude ai for business · informational · Angle: what Claude is, Projects, connectors (Google Workspace, Microsoft 365, HubSpot), privacy settings, 5 starter workflows. Links: /ai-consulting.
4. **How to use AI at work without risking customer data (NZ Privacy Act)** — status: planned
   kw: how to use ai, ai privacy nz, ai policy template · informational · Angle: Privacy Act 2020 + Privacy Commissioner guidance + MBIE Responsible AI guidance; a one-page AI use policy template. Strong trust piece.
5. **AI for tradies: 7 jobs to hand off this year** — status: planned
   kw: ai for tradies · commercial · Angle: quoting, job notes → invoices in Xero, review replies, scheduling. Niche page Canterbury trades.
6. **Website design in Christchurch: what a good site costs and includes in 2026** — status: planned
   kw: website design christchurch, web designer christchurch · commercial · Links: /web-design-christchurch.
7. **Best AI tools for small businesses in NZ (tested, 2026)** — status: planned
   kw: best ai tools, ai tools for small business · commercial · Angle: honest shortlist by job-to-be-done; note pricing in NZD where possible.
8. **Zapier vs Make for small business automation** — status: planned
   kw: workflow automation, zapier consultant · commercial.
9. **Google Ads for small business in NZ: a realistic starter budget** — status: planned
   kw: google ads for small business, google ads agency nz · commercial.
10. **Webflow vs WordPress for NZ small businesses** — status: planned
    kw: webflow vs wordpress · commercial.

Niche expansions after the first 10 (one article each, same template): AI for accountants & bookkeepers, AI for clinics/allied health, AI for hospitality, AI for real estate, AI for professional services; Canterbury town pages only when there's genuine local substance (no doorway pages).

## Discoverability beyond Google

- **AI answer engines** (ChatGPT, Claude, Perplexity, Gemini): clear entity info (Scalr, Karan, Christchurch, services) on every page, FAQ schema, cited stats, an `llms.txt` (exists in `public/`). Track with OpenSEO AI visibility once the site is live.
- **Google Business Profile**: category "Business management consultant" + secondary "Website designer"; weekly post reusing each new article.
- **LinkedIn**: each article → 1 post + 1 carousel. Local groups (Canterbury Employers' Chamber of Commerce, ChristchurchNZ events).
- **Directories / citations**: NZ business directories, Webflow Experts (when eligible), Clutch/GoodFirms profiles.

## Measurement (monthly)

OpenSEO: rank tracking for the priority keywords; Search Console striking-distance queries (positions 4–20) → refresh briefs; AI visibility checks for "AI consultant Christchurch / NZ" prompts.
Site: enquiries from `/ai-consulting` and articles (GA4 key event on the contact form).
