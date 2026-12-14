# AI renders: how it works and what to switch on

Page: `/ai-renders` (src/app/v4/ai-renders). Copy: `src/content/v4/renders.ts`.

## The flow

1. **Client uploads.** Files go straight from the browser to private Vercel Blob storage
   (`renders/uploads/…`, token from `/api/renders/upload`, 100 MB per file, 12 files).
2. **Order.** `/api/renders/order` saves the job (`renders/jobs/<id>.json`), emails Karan the brief
   with a review link, and emails the client a receipt.
3. **AI drafts.** With `GEMINI_API_KEY` set, Karan clicks "Make drafts" on the review page (or set
   `RENDER_AUTO_DRAFT=1` to start them on arrival). Images and PDFs are sent to Gemini as
   references; CAD/BIM files (DWG, IFC, SKP, RVT) need exporting to a PDF or image first.
   Drafts are private to Karan.
4. **Review.** `/api/renders/admin?job=<id>&token=<RENDER_ADMIN_TOKEN>`: see drafts, make more
   with extra direction, tick the ones to show, set price and payment link, and publish. That
   emails the client a private link: `/ai-renders/preview/<id>?k=<key>`.
5. **Preview and pay.** The client sees watermarked, downscaled previews and a Pay button (the
   job's Stripe Payment Link). Nothing is charged by the site itself.
6. **Unlock.** Mark the job **Paid** on the review page; the preview page then shows full-size
   downloads without watermarks. (A Stripe webhook can automate this later.)

## Accounts and keys

| Setting | Where | Needed for |
| --- | --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel → project → Storage → Blob (already used by the chatbot and forms) | Uploads, jobs, drafts |
| `RESEND_API_KEY` | Already set for the contact form | Job and client emails |
| `RENDER_ADMIN_TOKEN` | Make one: `openssl rand -hex 32`, add in Vercel env | Review page |
| `GEMINI_API_KEY` | Google AI Studio → Get API key, on a Google Cloud project with billing on | AI drafts |
| `GEMINI_IMAGE_MODEL` | Optional; check the exact Nano Banana model id in AI Studio | AI drafts |
| Stripe Payment Links | Stripe → Payment Links, one per pack (or per job) | Pay button |

Costs (Google's pricing page, Dec 2026): Nano Banana 3 is about US$0.05 per 2K image and
US$0.11 per 4K image. Use the paid tier: on the free tier Google may use uploads to train models.

## Examples

`public/v4/renders/example-floor-plan.svg` and `example-3d-model.svg` are generated from the same
room layout (a 14 × 10 m three-bedroom plan) so the before/after match. Add photoreal pairs to
`rendersExamples.items` once real jobs (with the client's permission) or your own sample plans
have been through the flow.
