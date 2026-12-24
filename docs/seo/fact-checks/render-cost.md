# Fact-check: What 3D renders cost in Australia and New Zealand

- **Page:** `/renders/cost`, content in `src/content/v4/render-cost.ts`
- **Date checked:** 24 December 2026
- **Checker:** independent agent (did not write the page)
- **Method:** each studio's page in `costSources` was opened on 24 December 2026 and every price, unit and GST wording compared. `costRanges` was then recomputed from those pages, and the per-still sums from `src/content/v4/renders.ts`. Claims about Scalr were compared with `renders.ts`, the render terms and `src/lib/v4/render-stripe.ts`. Some studio pages were read through a tool that returns quoted extracts rather than the full page; 3D Design Studios, Cleanpix, 3D Model Perspectives, 3DAV and JMDesign were also read in full.

**Layout change, 25 December 2026:** the page was redesigned with the same figures. The hero chart plots the eight house prices from `costSources` and Scalr's NZ$1,190 divided by four. Long notes moved out of the table into the line under it, and each studio's prices are now an itemised list.

**Totals (45 claims):** 29 supported · 14 partly supported · 1 unsupported · 1 could not check

## The eight studios (`costSources`)

| # | Claim | Source checked | Verdict | Fix |
|---|---|---|---|---|
| 1 | 3D Design Studios: outside or inside view from A$250, 60 second walkthrough from A$800, plus GST | https://3ddesignstudios.com.au/blog/3d-render-cost-australia/ | SUPPORTED | "$250 per view", "$250 per room", "from $800 +GST. 60 seconds long". Updated November 2026. Optional: add its own example, one outside view, two interiors and a 2D floor plan from A$860 (see #14). |
| 2 | Build 3D Render: outside A$445, inside A$345, aerial A$795, 3D floor plan A$445 a level, 60 second animation about A$3,900; GST not stated | https://build3drender.com.au/3d-rendering-cost | SUPPORTED | "per image", "per level", "A$65 per second (min. 30s) … 60 s from about A$3,900". No GST wording found there or on the home page. |
| 3 | Build 3D Render worked examples: A$1,580 for one unit type, A$2,715 for two | Same page | SUPPORTED | 445 + 2×345 + 445 = 1,580. 445 + 4×345 + 2×445 = 2,715. One streetscape, plus two interiors and one floor plan for each unit type. |
| 4 | Australian House Design Group: A$330 for a render or a 3D floor plan, GST included | https://www.australianhousedesigns.com.au/pages/professional-3d-rendering-services | SUPPORTED | "$330 (inc. GST) per image" for each. Optional: add that both together are A$440 for one house design. |
| 5 | Cleanpix: bespoke house A$1,200, small multi-residential A$1,500, interiors A$1,200 to A$1,500, furnished single-storey 3D floor plan A$600, plus GST, guide dated January 2026 | https://www.cleanpix.com.au/ | SUPPORTED, with an omission | All figures match. It also lists **"Volume Builder Facades from AU$650 + GST"**, which is the price that fits many of this page's readers. Change to: "Bespoke house from A$1,200, volume builder facade from A$650, small multi-residential from A$1,500, …" |
| 6 | Aurum Render: outside or inside A$1,000, air A$1,900, film A$6,500 a finished minute, plus GST | https://aurumrender.com.au/journal/3d-render-of-your-house/ and https://aurumrender.com.au/pricing/ | SUPPORTED | None |
| 7 | 3D Model Perspectives: first outside view NZ$149, townhouse block NZ$199, first inside view NZ$149 to NZ$199, 3D floor plan NZ$149, plus GST | https://www.3dmp.co.nz/pricing.html | SUPPORTED, with an omission | All figures match. Missing: **NZ$99 for each extra view from the same file**, and NZ$99 a render for container or other small homes. Add: "Extra outside views from the same file NZ$99. Container and other small homes NZ$99." |
| 8 | 3DAV: renders from NZ$200 depending on scale, or NZ$1,500 to NZ$2,500 plus GST for four images, by size of house | https://archipro.co.nz/professional/3dav/info | SUPPORTED | NZ$1,500 small, NZ$2,000 medium, NZ$2,500 large. The page doesn't say whether the $200 includes GST. |
| 9 | JMDesign: artist's impressions $200, 3D floor plan $120, 3D walkthrough from $650, GST included | https://www.jmdesign.co.nz/prices | PARTLY SUPPORTED | Prices match, but what they cover is missing. The $200 lists "4 different angles provided". The $650 walkthrough is web software the viewer explores ("view the software on any device through the web", https://www.jmdesign.co.nz/3d-walkthrough), not a video. The video is a separate item, "3D animated flythrough, $700 inc gst". Replace with: "Artist's impressions $200 with four angles provided, 3D floor plan $120, interactive 3D walkthrough from $650, animated flythrough $700. GST included." |

## The range table (`costRanges`), recomputed

| # | Row | Source checked | Verdict | Fix |
|---|---|---|---|---|
| 10 | One outside view of a house: A$250 to A$1,200, NZ$149 to NZ$200 | #1 to #9 | PARTLY SUPPORTED | Australia is right (250, 330, 445, 1,000, 1,200; Cleanpix 650 for volume facades). NZ is right for a standard house, but the lowest published figure is NZ$99, for container and small homes, and JMDesign's NZ$200 lists four angles, not one. Add the note: "One New Zealand studio charges NZ$99 for container and other small homes, and another lists four angles for its NZ$200." |
| 11 | Townhouse block: A$445 to A$1,500, NZ$199 | #2, #5, #7 | SUPPORTED | 3D Model Perspectives' wording is "Townhouse section or 6 (or more) houses". |
| 12 | One inside view: A$250 to A$1,500, NZ$149 to NZ$200; kitchens and living rooms cost more than bedrooms at some studios | #1, #2, #5 to #9 | SUPPORTED | Cleanpix (1,200 / 1,500) and 3D Model Perspectives (149 / 199) both split it that way. |
| 13 | View from the air: A$795 to A$1,900, NZ none published | #2, #6 to #9 | SUPPORTED | None of the three NZ pages prices an aerial still. |
| 14 | Set of four, Australia: A$1,580 (street view, two interiors, floor plan) | #1, #2 | PARTLY SUPPORTED | It isn't the lowest. 3D Design Studios publishes the same mix as its own example "at $860 +GST", with a 2D floor plan. Change to **"A$860 to A$1,580"**, with the note: "Australia: a street view, two interiors and a floor plan (2D at the lower price)." |
| 15 | Set of four, New Zealand: NZ$1,500 to NZ$2,500 (four images) | #7, #8, #9 | PARTLY SUPPORTED | This is one studio's range, not the lowest and highest found. JMDesign lists four angles for NZ$200 including GST. Adding up 3D Model Perspectives' prices gives NZ$596 plus GST for a street view, an outdoor view, a kitchen and a bedroom (149 + 99 + 199 + 149). As it stands, the row makes Scalr's NZ$1,190 look like the cheapest set in NZ, which the sources don't support. Change to **"NZ$200 to NZ$2,500"**, with the note: "New Zealand: four images. The NZ$200 is one studio's price for artist's impressions with four angles." Or delete the row. |
| 16 | 3D floor plan, one level: A$330 to A$600, NZ$120 to NZ$149 | #2, #4, #5, #7, #9 | PARTLY SUPPORTED | Figures right. "One level" is stated only by Build 3D Render and Cleanpix; the other three price "per image", "each" or give no unit. Change the item to "3D floor plan" with the note "Two Australian studios price by level". |
| 17 | Walkthrough video about 60 seconds, Australia: A$800 to A$6,500 | #1, #2, #6 | SUPPORTED | 800, about 3,900, and 6,500 a finished minute. |
| 18 | Walkthrough video, New Zealand: NZ$650, no length given | #9 | UNSUPPORTED | The $650 item is an interactive web walkthrough, not a video. Change to **"NZ$700"** (3D animated flythrough). The no-length note stays true. |
| 19 | "lowest and highest starting prices I found on eight studios' own pages" | All eight | PARTLY SUPPORTED | 3DAV was read on its ArchiPro profile. Say "on eight studios' own pages and profiles". The claim becomes true for every row once #14, #15 and #18 are fixed. |
| 20 | "Most leave GST out" | All eight | SUPPORTED | Five are plus GST (3DAV for its sets), two include it, one doesn't say. |

## Lead, SEO, packs, drivers, questions and FAQ

| # | Claim | Source checked | Verdict | Fix |
|---|---|---|---|---|
| 21 | Lead: "Australian studios that publish their prices start at A$250 to A$1,200 … New Zealand ones start at NZ$149 to NZ$200" | #10 | PARTLY SUPPORTED | It reads as every studio that publishes prices; only eight were read. Change to: "The five Australian studios I checked start at A$250 to A$1,200 for one outside view of a house. The three New Zealand ones start at NZ$149 to NZ$200." |
| 22 | Lead: four images of one home for NZ$1,190 | `renders.ts` | SUPPORTED | None |
| 23 | SEO title and description; "eight studios in Australia and NZ" | All eight | SUPPORTED | Five Australian, three New Zealand. |
| 24 | Prices in NZ dollars, not registered for GST | Render terms, section 3 | SUPPORTED | None |
| 25 | Single home: 4 stills, "About $298 a still" | `renders.ts` | SUPPORTED | 1,190 / 4 = 297.50 |
| 26 | Builder plan: contents and "$311 to $415 a still" | `renders.ts` | SUPPORTED | 2,490 / 8 = 311.25; 2,490 / 6 = 415 |
| 27 | Developer campaign: "From $367 to $550 a still" | `renders.ts` | PARTLY SUPPORTED | 5,500 / 15 = 366.67; 5,500 / 10 = 550. The pack is "From $5,500", so $550 isn't a ceiling. Change to: "$367 to $550 a still at the starting price, with the walkthrough and floor plans in the price". |
| 28 | Drivers: "One Australian studio's own example goes from A$1,580 … to A$2,715" | #3 | SUPPORTED | None |
| 29 | Drivers: aerials and video "sit at the top of most price lists" | All eight | PARTLY SUPPORTED | Only two studios price an aerial still and four price a moving walkthrough or film. Change to: "Both show much more than a street view does, and every studio here that prices them charges more for them." |
| 30 | Drivers: what you can send | `renders.ts`, FAQ "What do I need to send?" | SUPPORTED | None |
| 31 | Drivers: what counts as a change and what is new work | Render terms, section 4 | SUPPORTED | None |
| 32 | Drivers: a per-image studio can cost less than any set, "mine included" | #1, #4, #7 to #9 | SUPPORTED | This is honest and should stay. |
| 33 | Questions: extra stills $220 once the pack exists | `renders.ts` footnote | SUPPORTED | None |
| 34 | Questions: two rounds for each image | Render terms, section 4 | SUPPORTED | None |
| 35 | Questions: I check the image before you see it | `renders.ts`, FAQ and review section | SUPPORTED | None |
| 36 | Questions: when do I pay | `renders.ts`, terms section 3 | SUPPORTED | None |
| 37 | Questions: "Anywhere you market that project …" | Terms, section 7 | PARTLY SUPPORTED | The licence starts only after full payment. Change to: "Once you've paid, anywhere you market that project: …" |
| 38 | Questions: new plans are new work at $220 a still or as quoted | Terms, sections 3 and 4 | SUPPORTED | None |
| 39 | FAQ: six townhouses, Builder plan NZ$2,490 | `renders.ts` | SUPPORTED | None |
| 40 | FAQ: an aerial or your own site photo needs the Developer campaign, from NZ$5,500 | `renders.ts` | PARTLY SUPPORTED | Both are listed in that pack, but the main FAQ offers site photo placement with no pack limit, and extra stills are $220. Change to: "An aerial and your own site photo built on are part of the Developer campaign, which starts at NZ$5,500 for 10 to 15 stills." Karan to say whether an aerial can be a $220 extra on a Builder plan. |
| 41 | FAQ: one house render, ranges, "mostly before GST" | #10 | PARTLY SUPPORTED | Same limits as #10 and #21. Change the start to: "At the eight studios I checked on 24 December 2026, starting prices ran from …" |
| 42 | FAQ: pay in Australian dollars, "your bank does the conversion at its own rate" | Terms section 3; `render-stripe.ts` (checkout created in NZD) | PARTLY SUPPORTED | NZ dollars and card are right. Some cards add a foreign transaction fee, so say: "your bank or card provider converts it at its own rate and may add a fee." |
| 43 | FAQ: how current are these prices | All eight | SUPPORTED | None |
| 44 | Table title and "See the eight price lists" | All eight | PARTLY SUPPORTED | Fine once #19 is fixed. |
| 45 | Sources intro in `page.tsx`: "Scalr has no link to any of these studios" | None | COULD NOT CHECK | Only Karan can confirm this. |

### Other flags

- **Fairness:** the range table leaves out extra-view discounts, which matter when the page compares single images with a set. 3D Model Perspectives drops to NZ$99 and 3D Design Studios sells two interiors for A$490.
- **Mixed GST:** ranges mix prices with and without GST (A$330 and JMDesign's prices include it). The intro says most leave it out, which is enough if the source list keeps stating it for each studio.
- **Original input:** the page has no figure or example from a real Scalr job. That's honest, but rule 2 of the standards asks for something only Karan can offer.

## Sources not opened

- https://www.jmdesign.co.nz/3d-artist-impression (linked from JMDesign's price page) returned a 404, so whether "4 different angles" means four finished images couldn't be confirmed.

## Verdict

The individual prices are accurate. The table needs three corrections before review: the NZ video price (#18) and both "set of four" cells (#14, #15).

## After the check (24 December 2026)

All the wording and price fixes above were made in `render-cost.ts`. The "set of four" row was taken out of the table because the studios' sets don't hold the same things, and the "no link to any of these studios" line was replaced.
Still open for Karan: whether an aerial can be a $220 extra on the Builder plan.
