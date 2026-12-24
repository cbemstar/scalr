/**
 * FAQ — adapted from the live site's FAQ (scalr.co.nz #faq) for the AI-first offer.
 * Pricing questions are left out on purpose. Guardrails: no guaranteed savings or results.
 */
export type FaqItem = { id: string; question: string; answer: string }

export const faqs: FaqItem[] = [
  {
    id: "ownership",
    question: "Will I own what you build?",
    answer:
      "Yes, completely. You own the accounts, automations, code, domain and content. Everything sits in your name, so there’s no lock-in and no ongoing dependency on me unless you choose it.",
  },
  {
    id: "tools",
    question: "What do you build with?",
    answer:
      "Whatever suits your business — often Claude or ChatGPT, connected to your email, Xero or CRM through Zapier or Make. Websites are built in Webflow so you can edit them yourself. I recommend tools on fit and cost, not commission.",
  },
  {
    id: "direction",
    question: "What if I don’t like the direction?",
    answer:
      "You approve the plan before anything is built — a written workflow for automations, a design mockup for websites. If the direction isn’t right at that stage, I change it or we stop there.",
  },
  {
    id: "after-launch",
    question: "Can we make changes after launch?",
    answer:
      "Yes. Every automation comes with plain-English instructions, and websites come with a handover so your team can update content. For ongoing changes, monthly support covers upkeep and a set number of improvements each month, agreed with you — month to month, cancel any time.",
  },
  {
    id: "renders",
    question: "Does Scalr make renders for builders and developers?",
    answer:
      "Yes. Scalr makes photoreal street, interior and aerial renders, walkthroughs and 3D floor plans for homes sold off the plan in New Zealand, Australia and elsewhere. You send your drawings, and I check every image against them before you see it. Prices and examples are on the renders page.",
  },
  {
    id: "areas",
    question: "What areas do you serve?",
    answer:
      "Businesses across New Zealand and beyond. Scalr is based in Christchurch but works fully remotely — by video call, email and shared documents. There are no in-person visits.",
  },
]
