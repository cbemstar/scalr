/**
 * /renders/terms — client terms for the render service (B2B). Version in RENDER_TERMS_VERSION;
 * new orders record that they agreed to it. Karan approved the five key choices on 17 Dec 2026:
 * 50% deposit on Builder plan and Developer campaign, he keeps copyright and licenses the
 * project, 2 rounds of changes, portfolio use once marketed (opt-out before start), and client
 * files only through Google's paid Gemini API.
 */
import type { Metadata } from "next"
import Link from "next/link"

import { BracketLabel } from "@/components/v4/section-intro"
import { rendersRoute } from "@/content/v4/renders"

export const metadata: Metadata = {
  title: { absolute: "Render terms | Scalr" },
  description: "Terms for Scalr's off-plan render service: payment, changes, how you can use the images, AI, privacy and refunds.",
  alternates: { canonical: `${rendersRoute}/terms` },
}

const UPDATED = "25 December 2026"

type Section = { title: string; body: (string | string[])[] }

const sections: Section[] = [
  {
    title: "1. Who these terms are for",
    body: [
      "Scalr's render service is for businesses, such as developers, builders, architects and agents, buying in trade. When you order, you confirm you're buying for a business.",
    ],
  },
  {
    title: "2. Your order",
    body: [
      "You choose a pack, upload your drawings and photos and tell us what you need. We confirm the brief by email. Work starts once the brief is clear and any deposit is paid.",
    ],
  },
  {
    title: "3. Prices and payment",
    body: [
      [
        "Prices are in New Zealand dollars. Scalr is not registered for GST, so no GST is added.",
        "Single home pack: you pay the full price when you approve your previews, before the full-size files are released.",
        "Builder plan and Developer campaign: a 50% deposit once we've confirmed your brief, and the balance when you approve your previews.",
        "Extra stills and extra changes are quoted before we do them.",
        "Payments go through Stripe. Scalr never sees or stores your card details.",
        "Full-size, unwatermarked files are released only once payment is complete.",
      ],
    ],
  },
  {
    title: "4. Previews and changes",
    body: [
      [
        "You review watermarked previews on your private review page and leave comments there.",
        "Each image includes 2 rounds of changes. A change means adjusting materials, colours, lighting, landscaping, furniture or the camera angle within the design you supplied.",
        "A new design, changed plans or a new brief after work has started is new work, charged at $220 per still or as quoted.",
        "If you don't comment on previews within 10 working days, we treat them as approved.",
      ],
    ],
  },
  {
    title: "5. Artist's impressions",
    body: [
      "Renders are artist's impressions made with AI image tools and checked and edited by Scalr. They are not plans, they are not to scale, and they don't promise what the finished building, finishes, views, landscaping or surroundings will look like. They must not be used for construction or engineering, or relied on as a contractual description of a property. When you use them to market a property, you're responsible for labelling them as artist's impressions.",
    ],
  },
  {
    title: "6. What you supply",
    body: [
      "You confirm that you own, or have permission to use, every drawing, plan, photo and logo you send us, including the architect's or designer's copyright, and that the information you give is accurate. If a claim is made against Scalr because of material you supplied, you agree to cover Scalr's reasonable costs of that claim.",
    ],
  },
  {
    title: "7. Using the renders",
    body: [
      [
        "Scalr keeps the copyright in the renders and in its methods and prompts, to the extent copyright exists in them. This replaces the default rule in section 21(3) of the Copyright Act 1994.",
        "Once you've paid in full, you get a permanent, worldwide, non-exclusive licence to use the renders to market, sell, lease, fund and get approvals for the project named in your order. That covers websites, social media, listings, brochures, signboards, print, sales agents and planning documents.",
        "You may not resell the renders, use them for a different project, or use them to train AI models.",
        "Watermarked previews are for review only.",
        "If you need exclusive rights or a full copyright transfer, ask us for a quote.",
      ],
    ],
  },
  {
    title: "8. Showing our work",
    body: [
      "Once your project is being publicly marketed, Scalr may show the renders in its portfolio, on its website and in its advertising. We won't name you or show the address without your OK. If you'd rather we didn't, or want us to wait until a date, tell us in writing before work starts.",
    ],
  },
  {
    title: "9. How we use AI",
    body: [
      "Scalr makes renders with AI image models (currently Google Gemini through Google's paid API) and checks and edits every image before you see it. Under Google's paid API terms, your files aren't used to train Google's models. AI images can contain small errors; tell us and we'll fix them within your included changes.",
    ],
  },
  {
    title: "10. Consumer law",
    body: [
      "Because you're buying in trade, you and Scalr agree that the Consumer Guarantees Act 1993 and sections 9, 12A, 13 and 14(1) of the Fair Trading Act 1986 don't apply to this service, to the extent that is fair and reasonable.",
    ],
  },
  {
    title: "11. Cancelling and refunds",
    body: [
      [
        "Before work starts: a full refund of anything you've paid.",
        "After work starts: the deposit isn't refunded, and you don't owe the balance.",
        "If Scalr can't deliver what you ordered, we refund what you've paid for the undelivered work.",
      ],
    ],
  },
  {
    title: "12. Liability",
    body: [
      "Scalr's total liability for an order is limited to the amount you paid for that order. Scalr isn't liable for indirect or consequential losses, such as lost sales or delays.",
    ],
  },
  {
    title: "13. Files and how long we keep them",
    body: [
      "After your order is complete, we keep your uploads, previews and final files in our private archive, so you can download them again and we can pick up later changes. Ask us at any time and we'll delete them. Keep your own copies too. Our privacy policy explains who processes your files for us.",
    ],
  },
  {
    title: "14. General",
    body: [
      "New Zealand law applies. We may update these terms; the version in force when you order applies to that order. Questions: karan@scalr.co.nz.",
    ],
  },
]

export default function RenderTermsPage() {
  return (
    <div className="sk-container pt-[124px] pb-24 min-[810px]:pt-[150px]">
      <div className="flex max-w-[820px] flex-col gap-6">
        <BracketLabel>Render terms</BracketLabel>
        <h1 className="sk-h1">Terms for Scalr renders</h1>
        <p className="sk-lead text-sk-muted">
          These terms apply when you order renders from Scalr (Karan Kumar, sole trader, Christchurch, New Zealand) through{" "}
          <Link href={rendersRoute} className="underline">
            scalr.co.nz/renders
          </Link>
          . By placing an order you agree to them. Last updated {UPDATED}.
        </p>
      </div>

      <div className="mt-12 flex max-w-[820px] flex-col gap-4">
        {sections.map((s) => (
          <section key={s.title} className="rounded-sk-panel bg-sk-surface p-6 min-[810px]:p-8">
            <h2 className="sk-h5">{s.title}</h2>
            {s.body.map((b, i) =>
              Array.isArray(b) ? (
                <ul key={i} className="sk-body mt-3 flex list-disc flex-col gap-2 pl-5 text-sk-ink">
                  {b.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              ) : (
                <p key={i} className="sk-body mt-3 text-sk-ink">
                  {b}
                </p>
              )
            )}
          </section>
        ))}
        <p className="sk-small mt-4 text-sk-muted">
          How we handle personal information is in our{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
