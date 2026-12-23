# Meta conversion tracking

Pixel (dataset): "Scalr website", `1407897094642707`, in Scalr's ad account.

## What counts

| Meta event | When | Detail sent |
| --- | --- | --- |
| `PageView` | A public page opens | none |
| `Lead` | The server accepts the renders form, contact form or Start here; or the first chat message that leaves an email or phone number | `content_name`: `renders`, `contact`, `start` or `chat` |
| `Purchase` | An order's first payment goes through: the deposit on Builder and Developer packs, the full price on Single home | the order's whole price, `NZD`, an opaque order id |

Not counted, because the site can't see whether they happened: calls, emails, and bookings made on
Google Calendar. Leads from forms inside Facebook and Instagram ads are counted by Meta itself.
Karan's $1 payment test and Stripe test payments are never counted.

## Rules in the code

- **Ask first.** Nothing from Meta loads, and nothing goes to Meta, until the visitor says yes on the
  cookie notice (`src/components/cookies/cookie-notice.tsx`). The same answer covers Google Analytics,
  Tag Manager and PostHog (`src/lib/site-analytics.ts`). One rule for every country: UK and EU law need
  a yes first, and Australia's regulator found in 2026 that a privacy policy alone isn't enough notice.
  Global Privacy Control counts as no. The answer lasts a year and can be changed on `/cookies#choice`.
- **Private pages.** `PRIVATE_PATHS` in `src/lib/meta/shared.ts`. Add any new client or admin page there.
- **Only what we send.** Meta's automatic events and automatic page views are off (`src/lib/meta/pixel.ts`),
  because they'd pick up file names and private addresses.
- **Once each.** Browser and server copies share an event id, so Meta keeps one. The server sends a
  purchase from the Stripe webhook's send-once step.
- **Tests look like tests.** Anywhere but scalr.co.nz the events are called `TestPageView`, `TestLead` and
  `TestPurchase`.

## Server copies (Conversions API)

Off until `META_CAPI_ACCESS_TOKEN` is set in Vercel (Production; needs a redeploy). Worth having: clients
pay days after they order, often on another device, and some browsers block the pixel. It adds a hashed
email address for matching. Code: `src/lib/meta/capi.ts` and `src/lib/v4/render-purchase.ts`.
