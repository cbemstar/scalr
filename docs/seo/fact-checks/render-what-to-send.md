# Fact-check: What to send for a render, and artist's impressions

- **Pages:** `/renders/artist-impressions` (the `artist-impressions` entry in `src/content/v4/render-landings.ts`); `/renders/what-to-send` (`src/content/v4/render-brief.ts`, `src/components/v4/renders/brief-builder.tsx`); the item "Say when AI made the picture" in `src/content/v4/render-accuracy.ts`
- **Date checked:** 25 December 2026
- **Checker:** independent agent (did not write the pages)
- **Method:** the ACCC pages and the 2022 appeal and 2024 judgments were opened through a tool that returns extracts, some from stored copies (22 to 24 December). Claims about Scalr were compared with `src/content/v4/renders.ts`, the render terms and the other entries in `render-landings.ts`. The code was read, not run.

**Totals (41 claims):** 23 supported · 15 partly supported · 3 unsupported

## Part 1: legal and regulator claims

| # | Claim | Source checked | Verdict | Fix |
|---|---|---|---|---|
| 1 | ACCC: businesses should "clearly disclose where images have been digitally created or enhanced using AI" (`render-accuracy.ts`, line 61; repeated in the artist's impressions FAQ) | https://www.accc.gov.au/consumers/advertising-and-promotions/false-or-misleading-claims | SUPPORTED | Close to word for word. It is a bullet under "What a business should do", introduced by "Businesses should:". It is ACCC guidance, not a quoted section of the law, and the page's wording ("advice") says so. |
| 2 | "A short line under the image is enough to read on a phone" (`render-accuracy.ts`, line 61) | https://www.accc.gov.au/consumers/advertising-and-promotions/false-or-misleading-claims | UNSUPPORTED | The ACCC page gives no size, place or length. Straight after the ACCC sentence, "is enough" reads as if the ACCC accepts a short line. Replace with: "I'd put it in a line right under the image, big enough to read on a phone." |
| 3 | "In 2022 an Australian court found a render marked 'Artist Impression' misleading because it showed an opening that couldn't be built" (artist's impressions FAQ) | [2022] FCAFC 191, orders 2 to 4, [2], [7], [11], [14], [16]; [2024] FCA 1211 at [3] to [5], [9], [12], [27] to [29]; hearsay.org.au case note | PARTLY SUPPORTED | True, and the finding still stands: the 2022 orders were set aside and a new trial ordered, but only on whether the buyers had kept relying on the image. The parties stayed bound by the finding that the render was misleading, and the 2024 judgment repeats it. The sentence leaves out the appeal, so a reader who looks it up sees "appeal allowed". A narrower opening (about 3 to 4 m) could be built, so "as drawn" is needed. See the replacement below. |
| 4 | "Does the label protect me …? Not on its own" | Same judgments; [2022] FCA 242 at [64] to [66], read for the earlier check | SUPPORTED | General information, and labelled as such. |
| 5 | Guide lead: the label doesn't excuse a picture that's wrong | Same | SUPPORTED | None |
| 6 | Accuracy page now carries advice read on 25 December | `render-accuracy.ts`, lines 5 to 6 and 12 to 13 | PARTLY SUPPORTED | The page still says "Checked 24 December 2026" and the file comment says all sources were read that day. Change `ACCURACY_UPDATED` to "25 December 2026", `ACCURACY_UPDATED_ISO` to "2026-12-25", and the comment. |
| 7 | Accuracy checklist: "Label it as an artist's impression wherever buyers see it", next to the new AI item | `render-accuracy.ts`, `accuracyList` | PARTLY SUPPORTED | The checklist now leaves out what the new item asks for. Change to: "Label it as an artist's impression, and say AI was used, wherever buyers see it." |

**Replacement for the Ripani answer (#3):**

> Not on its own. In Ripani v Century Legend, the Federal Court of Australia found a render marked "Artist Impression" misleading because it showed an opening that couldn't be built as drawn. That finding stood through an appeal in 2022 and a second trial decided in 2024. My guide on AI renders and accuracy has the case and the rules. It's general information, not legal advice.

## Part 2: artist's impressions page

| # | Claim | Source checked | Verdict | Fix |
|---|---|---|---|---|
| 8 | Hero title: "An artist's impression that matches the drawings" | Terms, sections 5 and 9; `renders.ts` | PARTLY SUPPORTED | Reads as a guarantee; the terms say images can contain small errors and don't promise the finished building. Change to: "An artist's impression checked against the drawings". |
| 9 | Hero lead: "Send your elevations, floor plan or site plan. Get a photoreal picture of the finished home" | `render-brief.ts`, `briefViews` | PARTLY SUPPORTED | "Or" says a site plan alone will do. No view in the brief builder can start from a site plan alone. Change to: "Send your elevations, plus the floor plan and site plan if you have them." |
| 10 | "Agents often say artist's impression, builders often say render" | None. One NZ studio (BASE3D, on ArchiPro) uses both names for the same work | UNSUPPORTED | Change to: "Some people say artist's impression, others say render". |
| 11 | Street, aerial, interior and outdoor views; photoreal; checked before you see it | `renders.ts` | SUPPORTED | None |
| 12 | SEO title and description, link text | `renders.ts` | SUPPORTED | None |
| 13 | Rooflines, windows, doors, cladding, rooms and walls, driveways should be the same as the drawings | `renders.ts` ("the building itself should match your drawings"); accuracy page | SUPPORTED | Holds because the column says "How close it should be". |
| 14 | "Views and neighbours: What's really there. If it isn't, say so next to the picture" | ACCC page on fine print; Terms, section 5 | PARTLY SUPPORTED | Suggests a note cures an invented view. The same guide says a label doesn't excuse a wrong picture, and the ACCC says fine print must not conflict with the overall message. Change to: "What's really there, going by your site photo. Leave out a view the home won't have." |
| 15 | Trees shown grown in; furniture and cars are styling | `renders.ts` (planting and styling) | SUPPORTED | None |
| 16 | "Usually yes": an artist's impression is a render; some studios still draw them by hand or in watercolour | chrisfothergill.co.uk (watercolour impression of a proposed housing development); BASE3D | SUPPORTED | The example found is in the UK. The sentence doesn't name a country. |
| 17 | "What should I write under the image?" Say it's an artist's impression, made with AI; "I use AI for the drafts" | Terms, sections 5 and 9; ACCC | SUPPORTED | Add the country, since the page serves NZ too: "In Australia, the ACCC tells businesses to …" |
| 18 | $1,190 in New Zealand dollars for four images of one home | `renders.ts` (1 street, 2 interiors, 1 outdoor) | SUPPORTED | None |
| 19 | The cost guide lists what eight studios publish for a single image | `render-cost.ts` (5 Australian, 3 New Zealand) | SUPPORTED | None |

## Part 3: what to send, and the brief builder

| # | Claim | Source checked | Verdict | Fix |
|---|---|---|---|---|
| 20 | Lead: elevations, floor plan, site plan and colours; a PDF is enough to start the conversation | `renders.ts` FAQ; `render-cost.ts`, cost drivers | SUPPORTED | None |
| 21 | File table: front elevation, floor plan, site plan, colours, site photo | `renders.ts`; interior and 3D floor plan guides | SUPPORTED | None |
| 22 | File name "The other elevations" | Brief text the builder writes | PARTLY SUPPORTED | Unclear out of context: Deck or courtyard shows "Still needs: floor plan, the other elevations" and the copied brief says "Don't have yet: The other elevations". Rename to "Side and rear elevations". |
| 23 | Sections settle "Ceiling heights and the roof pitch" | House renders FAQ; general drawing practice | PARTLY SUPPORTED | Elevations normally show the pitch too, and the table already gives the front elevation the roofline. Change to: "Ceiling heights, and the roof pitch if the elevations don't give it." |
| 24 | Street view needs the front elevation; colours, site plan and photo help | House renders guide ("Send the front elevation and the colour schedule") | PARTLY SUPPORTED | Enough for a straight-on view. A view from an angle also shows a side. Add `elevations` to `helps`. |
| 25 | Aerial needs the site plan and all elevations; colours and photo help | Off-plan page ("Send your elevations and site plan") | PARTLY SUPPORTED | Needs are right. An aerial is mostly roof, and the builder never asks about it. Add `sections` to `helps`, or add a roof plan as a file. |
| 26 | Interior needs only the floor plan; colours and sections help | Interior guide | PARTLY SUPPORTED | "Floor plan is enough to start" matches. The interior guide says "Sections **or elevations** show" ceiling height and window sizes, but the builder leaves elevations out. Add `front` and `elevations` to `helps`. |
| 27 | Deck or courtyard needs the floor plan and the other elevations | House renders guide | SUPPORTED | None, apart from the file name above. |
| 28 | 3D floor plan needs only the floor plan | 3D floor plans FAQ | SUPPORTED | That FAQ says "with dimensions". Consider "Floor plan, with dimensions" as the file name. |
| 29 | Walkthrough video needs the floor plan **and front elevation** | `renders.ts`, walkthrough caption: "the finished interior: kitchen, living and out to the deck" | PARTLY SUPPORTED | The sample walkthrough is an interior and never shows the front, so "Still needs: front elevation" is wrong for it. Change to `needs: ["floor"]`, `helps: ["front", "elevations", "colours", "sections"]`. |
| 30 | "A render fills every gap with something" | `render-cost.ts` ("Gaps turn into questions, or into guesses") | SUPPORTED | None |
| 31 | Builder lead: "Nothing is sent from this page" | `brief-builder.tsx`, line 63; `src/lib/track.ts`; `src/lib/posthog-init.ts` | PARTLY SUPPORTED | The text isn't sent, but the number of views and files goes to analytics, for visitors who allow it. Change to: "Your brief stays in this browser until you send the form." |
| 32 | "Save a round: Five things that cause changes later" | None; the SEO brief says Karan still has to give a real example | UNSUPPORTED | No evidence they cause changes, and the fifth (permission) is not about changes at all. Change the label to "Before you send" and the title to "Five things to sort out first". |
| 33 | Mistakes 1 to 4: one current set, name what's decided, mark the viewpoint, say where it will be used | Interior guide (dot and arrow); advice | SUPPORTED | None |
| 34 | Mistake 5: the terms ask you to confirm you own or may use the drawings, including from the architect or designer | Terms, section 6 | SUPPORTED | Right, and it stops short of legal advice. |
| 35 | FAQ: PDFs or images are fine; DWG, DXF, IFC, SketchUp and Revit work | `rendersUpload`; `renders.ts` FAQ | SUPPORTED | None |
| 36 | FAQ: hand sketch | House renders FAQ | SUPPORTED | None |
| 37 | FAQ: colours within two rounds; a second scheme is $220 once the pack exists | Terms, sections 3 and 4; `rendersPacks.footnote` | PARTLY SUPPORTED | Correct, but the page never says the currency and Australians will read it. Change "$220" to "NZ$220". |
| 38 | FAQ: up to 12 files of 100 MB; "If you have more, put them in a ZIP" | `rendersUpload`; `RENDER_MAX_BYTES` in `src/lib/v4/renders.ts` | PARTLY SUPPORTED | The ZIP has the same 100 MB limit, which the answer to "How big?" must say. Change to: "If you have more files, put them in a ZIP. Each ZIP can be up to 100 MB too." |
| 39 | FAQ: stored privately, used only for your job, never used to train AI | `rendersUpload.privacy`; terms, section 9; upload route uses `access: "private"` | SUPPORTED | None |
| 40 | FAQ: kept 12 months after the order is complete, then deleted, or sooner if you ask | Terms, section 13; privacy page | SUPPORTED | Matches the published promise. No code in the repo deletes files on a schedule, so it depends on Karan doing it. Files dropped on the form but never sent as an order are stored too, and have no order date to count from. |
| 41 | Page title, SEO description and link text | The page itself | SUPPORTED | None |

## Code review

Read only: the packages aren't installed in this clone, so nothing was run in a browser.

| Where | Problem | Fix |
|---|---|---|
| `brief-builder.tsx`, line 163 | The `<pre>` repeats the visitor's notes as page text. PostHog session replay masks form fields by default but not page text. Whether replay is on is set in PostHog and can't be seen here. | Add `ph-no-capture` to the `<pre>`. |
| `brief-builder.tsx`, line 167; `what-to-send/page.tsx`, line 58 | Only this one link saves the brief. "Upload your plans" in the page header, or any other link to the form, opens it with empty notes. A Ctrl or Cmd click may do the same, because a new tab doesn't always share `sessionStorage`. | Save the brief whenever it changes, and keep `track` on the click. |
| `upload-form.tsx`, line 104 | The brief is removed as soon as the form reads it. A refresh, or going back to look at the guide, loses it. | Remove it once the order is sent. |
| `brief-builder.tsx`, line 171 | The button stays on "Copied", and a second copy isn't announced. | Reset to `idle` after about two seconds. |

No problem found with: the empty-notes guard, the 4,000 character cut (the server's limit is the same), blocked storage, React running the effect twice in development, native checkboxes inside labelled fieldsets, or the focus rings. The keyboard can reach every control.

## Sources not opened or only partly read

- [2022] FCAFC 191 and [2024] FCA 1211: the tool stops at 120,000 characters, and only the first 100,000 of the 2022 appeal were read. The relief section of the 2024 judgment was out of reach; its result comes from the catchwords and paragraph [12].
- [2022] FCA 242 was not opened again; paragraph numbers come from `render-ai-accuracy.md`.
- Corrs Chambers Westgarth's case note came back empty.

## Verdict

Prices, rounds, formats, storage and permission all match the terms. The ACCC point is right, but the sentence after it isn't the ACCC's. The Ripani line is true and needs the appeal added. The view mapping has one real error (the walkthrough) and three gaps.

**Fixes applied, 25 December 2026:** every wording and data fix above, plus the brief hand-off, copy button and replay masking. Walkthrough now needs only the floor plan.
