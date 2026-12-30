# AI renders: how it works and what to switch on

Page: `/renders` (src/app/v4/renders). Copy: `src/content/v4/renders.ts`.

Landing pages for search and ads (same sections, own hero, points, featured pack and questions;
copy in `src/content/v4/render-landings.ts`):

- `/renders/off-plan-marketing` for developers (featured: Developer campaign)
- `/renders/house-renders` for builders (featured: Builder plan)
- `/renders/3d-floor-plans` for 3D floor plan searches (featured: Builder plan)

## Launch checklist

1. Add `RENDER_ADMIN_TOKEN` and `GEMINI_API_KEY` (paid tier) in Vercel, Production and Preview.
2. Run the example script (below) so the before/after pairs have photoreal renders.
3. Stripe Checkout (see "Stripe" below): add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
   Test with test keys first; switch to live keys only when you're ready to take real money.
4. Send a test job through the live form with your own email and a PDF, then delete it.
5. In GTM, add a Google Ads conversion tag on the custom event `scalr_generate_lead` with the
   trigger condition `form equals renders` (Data Layer Variable `form`). Optional micro
   conversion: `scalr_render_files_added`.
6. Ads: use the landing pages above as final URLs, with auto-tagging on. Each job's email and
   review page show the landing page and ad tags it came with ("Came from").

## Tracking

- `generate_lead` with `{ form: "renders", pack, files, page }` when a job is sent.
- `book_call_click` and `phone_click` with `{ page, area }`, from any booking link or phone number on the site.
- `render_files_added` with `{ count }` the first time files are dropped in.
- Both go to GA4 (gtag) and the data layer as `scalr_<event>` for GTM, via `src/lib/track.ts`.
- Meta (Facebook and Instagram ads) gets a `Lead` and, once paid, a `Purchase`: see `docs/growth/meta-tracking.md`.
- The order saves `source` (landing page, referrer, utm_*, gclid). The first tagged landing in a
  browser tab is kept for the rest of the visit.

## The flow

1. **Client uploads.** Files go straight from the browser to private Vercel Blob storage
   (`renders/uploads/…`, token from `/api/renders/upload`, 100 MB per file, 12 files).
2. **Order.** `/api/renders/order` saves the job (`renders/jobs/<id>.json`), emails Karan the brief
   with a review link, and emails the client a receipt.
3. **AI drafts.** With `GEMINI_API_KEY` set, Karan clicks "Make drafts" on the review page (or set
   `RENDER_AUTO_DRAFT=1` to start them on arrival). Images and PDFs are sent to Gemini as
   references; CAD/BIM files (DWG, IFC, SKP, RVT) need exporting to a PDF or image first.
   Drafts are private to Karan.
4. **Review.** Open `/admin` and press "Email me a sign-in link": the link goes to
   `RENDERS_TO_EMAIL` and works for 15 minutes. One sign-in covers the renders and client admins
   for 90 days. `/admin` then lists what needs you and `/admin/renders` every job; open one to see
   drafts, make more with extra direction, or upload your own finished renders on its Images tab
   (clients download exactly those files). Tick the ones to show, set the price in NZD, and publish. That emails the client a private link
   (`/api/renders/open?job=<id>&k=<key>`), which stores their key in a cookie and opens the clean
   page `/renders/preview/<id>`, so keys never reach analytics or other sites.
5. **Review.** The client sees watermarked, downscaled previews and a comment panel (per image or
   general). Each comment emails Karan; he replies on the review page (optionally emailing them).
   Republishing different images or a new price asks the client to approve again.
6. **Approve and pay.** Approving opens a Pay button: a Stripe Checkout Session for the job's
   price in NZD (no GST). Each new checkout closes the previous one.
7. **Unlock.** The job is marked paid only from Stripe: the signed webhook, or the session read
   back from Stripe when the client returns. It must be paid, for this job, in NZD, for the exact
   price. The page then offers the full-size files without watermarks. The webhook emails the
   client and Karan once. A payment that doesn't match (old price, second payment) emails Karan
   to refund or unlock by hand. "Paid" on the review page is for payments made outside Stripe.

## Stripe

Testing (no real money):
1. Stripe dashboard → switch to **Test mode** → Developers → API keys → copy the secret key
   (`sk_test_…`) into Vercel as `STRIPE_SECRET_KEY`, for Preview only.
2. Run a job on the preview site: order, publish with a price, open the client link, comment,
   approve, pay with card `4242 4242 4242 4242`, any future date and any CVC.
3. Preview deployments sit behind Vercel's login, so Stripe's webhook can't reach them. The
   return from checkout still confirms the payment by reading it from Stripe, so files unlock;
   only the "paid" emails need the webhook.

Going live (when ready):
1. Live secret key (`sk_live_…`) as `STRIPE_SECRET_KEY` for Production.
2. Developers → Webhooks → add endpoint `https://www.scalr.co.nz/api/renders/stripe-webhook`,
   events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Put its
   signing secret (`whsec_…`) in `STRIPE_WEBHOOK_SECRET` for Production.
3. Set Stripe's payout bank account to the one your freelance income goes to (e.g. Hnry).

## Accounts and keys

| Setting | Where | Needed for |
| --- | --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel → project → Storage → Blob (already used by the chatbot and forms) | Uploads, jobs, drafts |
| `RESEND_API_KEY` | Already set for the contact form | Job and client emails |
| `RENDER_ADMIN_TOKEN` | Make one: `openssl rand -hex 32`, add in Vercel env | Review page |
| `GEMINI_API_KEY` | Google AI Studio → Get API key, on a Google Cloud project with billing on | AI drafts |
| `GEMINI_IMAGE_MODEL` | Optional; check the exact Nano Banana model id in AI Studio | AI drafts |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys (test key while testing) | Checkout |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Developers → Webhooks → your endpoint's signing secret | Paid emails, and unlocking if the client closes the tab |
| `RENDERS_DEFAULT_PAYMENT_URL` | Optional Stripe Payment Link | Pay button only when Stripe keys aren't set |
| `RENDERS_FROM_EMAIL` | Optional. A sender on a domain verified in Resend | Defaults to `Karan at Scalr <karan@mail.scalr.co.nz>`. mail.scalr.co.nz must show Verified in Resend before this goes live. Replies go to RENDERS_TO_EMAIL, CONTACT_TO_EMAIL or karan@scalr.co.nz |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile, same keys as the contact form | Spam check on orders (on whenever both are set) |

Costs (Google's pricing page, Dec 2026): Nano Banana 3 is about US$0.05 per 2K image and
US$0.11 per 4K image. Use the paid tier: on the free tier Google may use uploads to train models.

## Examples

The before/after pairs live in `src/content/v4/render-examples.json`, written the way off-plan
marketing works: the drawings a builder already has (elevation, site plan, floor plan) next to
the images buyers see. The drawings in `public/v4/render-examples/` are sample drawings, not client work.
Six examples taken down in December 2026, and what to fix in each: `docs/renders/held-examples.md`.

The photoreal "after" images are made with Gemini, then checked by eye:

```bash
GEMINI_API_KEY=... node scripts/render-examples.mjs
```

That fills in `after` for each pending pair and puts the photoreal pairs first (the hero uses the
first one). Until then, pending pairs are hidden on the live site and shown as "pending" on preview
deployments. Swap in real client work only with the client's permission.
