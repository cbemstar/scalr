# Scalr content standards (articles and blog)

Karan's rules for every article on scalr.co.nz, set 9 December 2026. They override anything
looser in `ARTICLE_TEMPLATE.md`, `content-plan.md` or any scheduled routine. Based on Google's
"Creating helpful, reliable, people-first content" guidance.

## 1. People-first, never search-first

- Write for a real reader with a real problem: a prospective Scalr client (an NZ small-business
  owner or team). Never write mainly to attract search traffic.
- Before writing, check the piece will add original information, analysis or experience beyond
  what already ranks. If it can't, don't write it.
- Never: write to a word count, cover lots of topics hoping some rank, chase trends outside
  Scalr's field, summarise other articles without adding value, promise answers that don't
  exist, or change `updated` dates without a real content change.
- Self-assess every draft:
  - Is the title descriptive and not exaggerated?
  - Would someone bookmark or share it?
  - Is it better than what currently ranks?
  - Is it free of spelling and style slips (NZ English)?
  - Does the reader leave without needing to search again?

## 2. No mass production

- At most one article a week, unless Karan says otherwise.
- Each article must contain something only Karan can offer: a real client situation
  (anonymised, and only with his OK), his process, a number from his own work, a mistake he
  learned from, or a clear opinion he will stand behind. **Ask Karan for these. Never invent them.**
- Never invent clients, testimonials, results, statistics, credentials or quotes.

## 3. Research before writing

Start each article with a short brief in `docs/seo/briefs/<slug>.md`:

1. Who it's for, and the question it answers.
2. What the top results already say, and what's weak or missing in them.
3. Karan's original angle (from his answers, not assumed).
4. The 3–6 sources it will rely on.

- Prefer primary sources: official docs, standards bodies, government data (MBIE, Stats NZ,
  Privacy Commissioner), peer-reviewed research, original surveys. Use secondary blogs only to
  understand the landscape, never as a cited source.
- **Finding research (OpenAlex, added 19 December 2026):** when OpenAlex tools are available,
  use them for scholarly sources: `search_works` to find papers on the question, `get_work` for
  the full record (authors, year, venue, abstract, open-access link), and `resolve_references` to
  confirm every cited paper exists and its details are right. Consensus and web search remain
  fine for finding candidates; OpenAlex is the check.
  - Cite the DOI link (https://doi.org/...) or the publisher's page, not an aggregator.
  - Claim only what the paper itself shows (read the abstract at least, and the full text where
    the claim rests on a detail). State the setting, sample and year when they limit how far it
    applies to NZ small businesses.
  - Research supports Karan's experience; it never replaces his input (rule 2). An article that is
    only a literature summary fails rule 1.
  - The fact-check (rule 4) re-checks every scholarly citation with `get_work` or
    `resolve_references`, and notes "OpenAlex: verified" or what didn't match.
  - If OpenAlex isn't available in a session, say so in the brief or PR and verify papers by DOI
    instead. Never guess a citation.
- Where research matters, grade the evidence honestly as strong, promising, weak or contested,
  and say how sure we are. Never say "proven" unless it truly is.

## 4. Fact-check gate: no checklist, no publish

- After drafting, check every factual claim against its source in a separate pass, done by a
  separate agent (or fresh session) that didn't write the draft.
- Mark each claim supported, partly supported or unsupported. Cut or fix anything unsupported.
  Never quote a number the source doesn't actually report.
- Keep the checklist with the article: `docs/seo/fact-checks/<slug>.md`.

## 5. Who, How, Why

- **Who:** a real byline (Karan), linked to the real About page. No fake authors or AI headshots.
- **How:** say honestly where AI tools helped, and that Karan reviewed and checked everything.
- **Why:** to help clients make better decisions, not to rank.

## 6. Honest commercial tone

No hype, fake urgency or overclaiming. Plain, clear language. Calls to action are helpful, not
pushy (the site's CTA is the free 30-minute intro call).

## 7. Improve before adding

Before proposing a new article, check whether an existing one should be updated, merged or
improved. Better pages beat more pages.

## 8. Review

Karan reads and approves every article before it goes live. New articles go in with
`status: draft` in a draft pull request; only Karan's approval flips them to `published`.
Flag anything uncertain in the PR.

## Workflow summary

1. Check existing articles first (rule 7).
2. Propose a topic + questions for Karan's original input (rule 2). Wait for his answers.
3. Write the brief (rule 3), finding and checking scholarly sources in OpenAlex.
4. Draft as `status: draft`.
5. Independent fact-check, saved next to the brief (rule 4), with scholarly citations re-verified in OpenAlex.
6. Self-assessment (rule 1) in the PR body, with everything uncertain flagged.
7. Karan reviews and approves (rule 8), then publish.
