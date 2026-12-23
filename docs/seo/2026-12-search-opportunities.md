# Search opportunities, December 2026

Read on 23 December 2026. Search Console and GA4 figures are Scalr's own; demand and difficulty
(KD, 0 to 100, lower is easier) are OpenSEO estimates per month.

**Read this first:** the site is new to Google, so its own data is thin. From 20 September to
20 December it had 86 impressions and 1 click in Search Console, and GA4 recorded 5 sessions from
Google organic and 3 from ChatGPT (23 September to 22 December). That is too little to say which wording
earns more clicks. The ranking below rests mostly on search demand and on faults found on the
pages, not on proven results.

## Pages and searches with the most to gain

| # | Page | Searches (per month) | Where Scalr stands | What changes in this branch |
|---|---|---|---|---|
| 1 | `/seo-christchurch` | seo christchurch 720 (KD 2), seo agency christchurch 390 (KD 0), seo services christchurch 110 (KD 0) | Position 30 for "seo christchurch" (1 impression) and 12.5 for "seo agency christchurch" (2) | Link from the home page, an honest "Is Scalr an SEO agency?" answer, "Local SEO" in the enquiry form |
| 2 | `/web-design-christchurch` | website design christchurch 880 (KD 16), web designer christchurch 480 (KD 34), web design christchurch 210 (KD 16) | No impressions seen for these yet | Shorter title that fits, designer-or-agency answer, links from four case studies |
| 3 | `/renders` and its three pages | Australia: architectural renders 720 (KD 21), house renders 590 (KD 0), 3d architectural rendering 320 (KD 0), 3d floor plans 210 (KD 20), 3d rendering services 170 (KD 0). NZ: 10 to 20 each | `/renders` is unknown to Google | Titles and descriptions name Australia as well as NZ, a cost answer, a render as the shared-link picture |
| 4 | `/google-ads-christchurch` | google ads christchurch 70 (KD 0) | Position 32 (7 impressions) | Title now says management, link from the Jetmaxx case study |
| 5 | `/websites-for-tradies` | websites for tradies 40 | Position 41.5 (2 impressions) | Links from two case studies and the missed calls article |

Positions are from Search Console, 15 to 23 December.

## Faults fixed

- **Phone speed.** Lighthouse mobile scores were 37 to 51 on `/about`, `/blog`, `/contact`, an article,
  `/google-ads-christchurch` and `/monthly-support`; on the first five the main content took 8.5 to
  10.1 seconds to show. The first screen now shows without waiting for JavaScript, the intro
  animation plays only when a visit starts on the home page, and unused scripts no longer load on
  every page. Not measured yet: run the audit again once live. The home page test timed out, so it has no score.
- **Shared links.** Most pages showed the home page's title and address when shared. Each now has its own.
- **Titles and descriptions.** 5 titles and 21 descriptions were longer than Google usually shows.
- **Enquiry form.** It had no option for local SEO or renders. It does now, and starts on the
  topic of the page the visitor is on.
- **Visitor numbers.** About half of GA4 page views (192 of 375, 23 November to 22 December) came from
  preview builds and localhost. Only the live site is counted from now on.
- **Sitemap.** Every page claimed to have changed today. Only real dates are listed now.
- **Price conflict.** `/renders/off-plan-marketing` said extra stills are $120. The packs and the terms say $220,
  so the page now says $220.

## Not fixed here, for Karan

1. In Search Console, inspect `/renders`, `/about` and `/work/jetmaxx`, and press Request indexing. Google
   didn't know the first two on 23 December and had found but not indexed the third.
2. Christchurch searches show map listings above the ordinary results, so Google Business Profile photos and
   reviews matter as much as these pages.
3. Several competitors publish a "from" price for websites. Scalr doesn't. Worth deciding before the cost article below.

## Next articles

Briefs: [`website-cost-christchurch-nz.md`](./briefs/website-cost-christchurch-nz.md) and
[`render-cost-australia-nz.md`](./briefs/render-cost-australia-nz.md). Both need Karan's answers before drafting.
