/**
 * FAQ — answers adapted from the AI research brief (§4), tightened. NZ English.
 * Guardrails: no guaranteed time savings; a person reviews anything customer-facing.
 */
export type FaqItem = {
  id: string
  question: string
  answer: string
}

export const faqs: FaqItem[] = [
  {
    id: "what-does-an-ai-consultant-do",
    question: "What does an AI consultant actually do for a small business?",
    answer:
      "We find the repetitive work that eats your week — inbox sorting, quotes, data entry, follow-ups — and set up AI assistants and automations inside the tools you already use. It starts with an audit and a baseline, so we fix the right things first and can show what changed.",
  },
  {
    id: "is-my-data-safe",
    question: "Is my data safe?",
    answer:
      "We use business-grade AI accounts, where your data isn’t used to train public models by default, and connect only the tools and folders each task needs. Every workflow is checked against the Privacy Act 2020. Customer personal information never goes into an AI tool without consent or a proper basis, a person reviews anything customer-facing, and you can revoke access at any time.",
  },
  {
    id: "do-i-need-technical-staff",
    question: "Do I need technical staff?",
    answer:
      "No. We do the setup, write plain-English instructions for each workflow and train your team. If something breaks when an app updates, our support plan covers the fix.",
  },
  {
    id: "which-tools",
    question: "Which tools do you use?",
    answer:
      "Whatever suits your business — often Claude, ChatGPT or Microsoft Copilot, connected to Google Workspace or Microsoft 365, Xero, HubSpot and Shopify through built-in connectors or Zapier, Make and n8n. We recommend tools on fit and cost, not commission, and you own every account and automation.",
  },
  {
    id: "how-quickly",
    question: "How quickly will we see time savings?",
    answer:
      "Most quick wins are live within a few weeks of the audit. How much time you save depends on your volumes, so we measure your starting point first and report the hours actually saved — no guarantees. As a guide, independent research suggests regular AI users save a couple of hours a week.",
  },
  {
    id: "websites-and-ads",
    question: "Do you still do websites and Google Ads?",
    answer:
      "Yes. We still design and build Webflow sites, run Google Ads and set up email marketing. They work well alongside AI — for example, enquiries from your site or ads can get a fast, on-brand first reply that you approve.",
  },
]
