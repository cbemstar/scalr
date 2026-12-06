---
title: "Anthropic’s Claude for business: a guide for Kiwi teams"
slug: anthropic-claude-for-business-nz
description: "A practical guide to Anthropic's Claude for NZ businesses: which plan, Projects, connectors, privacy settings and five starter workflows."
date: 2026-12-06
updated: 2026-12-06
author: "Karan — Scalr"
category: "AI tools"
targetKeyword: "anthropic ai"
secondaryKeywords:
  - claude ai for business
  - anthropic claude
  - claude for small business
cover: /v3/brand/article-ai-assistant.jpg
coverAlt: "Phone on a navy pedestal showing an AI assistant drafting a quote reply from a price list"
faq:
  - q: "Is Claude safe to use for business in New Zealand?"
    a: "It can be, if you choose the right plan and settings. On Anthropic's commercial plans (Team, Enterprise and the API) your inputs aren't used to train models by default. On personal plans you control a model-training setting yourself. Either way the Privacy Act 2020 applies, so keep customer personal information out unless you have a proper basis, and check outputs before they go to customers."
  - q: "Which Claude plan should a small business use?"
    a: "For trying it out, a personal Pro plan is fine for non-sensitive work. Once a team is using it with business information, a Team plan is usually the better fit, because it comes under Anthropic's commercial terms with central admin and no model training on your data by default. Check Anthropic's pricing page for current plans and prices."
  - q: "Does Claude connect to Xero?"
    a: "We haven't confirmed an official Xero connector for Claude. Claude's connectors directory does include Google Workspace, Microsoft 365, HubSpot and Shopify. Xero data can be brought in through Xero's API or an automation platform such as Zapier, Make or n8n, set up carefully with limited access."
  - q: "What is the difference between Claude and ChatGPT for business?"
    a: "Both are capable general-purpose AI assistants with business plans, file handling and connections to other tools. The better choice usually comes down to which one fits your existing tools, your team's preference and the data terms of the plan you pick. Many businesses trial both on the same real task before deciding."
  - q: "What are Claude Projects?"
    a: "Projects are workspaces inside Claude where you keep related chats together with reference documents and standing instructions, such as your price list, procedures and tone of voice. Every chat in the project can draw on that material, so you don't have to re-explain your business each time."
status: published
placeholder: false
---

Anthropic's Claude has become one of the most capable AI assistants available, and a lot of New Zealand businesses are now trying it alongside, or instead of, ChatGPT and Microsoft Copilot. But a chat window on its own doesn't change how a business runs. The value comes from setting it up properly: the right plan, your own reference material, sensible connections to your tools, and clear rules about data.

This is a practical guide for Kiwi teams: what Claude is, which features matter for a small business, how to handle privacy under New Zealand law, and five workflows worth starting with.

## What Claude is (and who Anthropic is)

Claude is an AI assistant made by Anthropic, a US-based AI company. You can use it in a web browser, desktop app or mobile app, and businesses can also build it into their own systems through Anthropic's API. Like other modern assistants, it can draft and edit writing, summarise long documents, analyse spreadsheets, answer questions about files you give it, and work with other tools through connectors.

Where Claude tends to shine for small businesses is long, careful writing and reading: turning messy notes into a clear quote, summarising a 40-page tender, or drafting a customer email that actually sounds like you.

## Choosing a plan

Anthropic offers personal plans (Free, Pro and higher-usage tiers) and business plans (Team and Enterprise), plus pay-as-you-go API access. Plans and prices change regularly, so check [Anthropic's pricing page](https://claude.com/pricing) for current details rather than relying on any article, including this one.

The most important difference for a business isn't features; it's which **terms** your data falls under.

- **Personal plans (Free, Pro and similar)** come under Anthropic's consumer terms. Since August 2025, [users choose whether their chats can be used to improve Anthropic's models](https://www.anthropic.com/news/updates-to-our-consumer-terms), and can change that in their privacy settings at any time.
- **Business plans (Team, Enterprise) and the API** come under Anthropic's commercial terms. Anthropic states that [by default it will not use inputs or outputs from its commercial products to train its models](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training).

A sensible rule of thumb: if staff are putting business or customer information into Claude, use a business plan so the business controls the accounts and the data terms. A personal plan is fine for one person testing ideas with non-sensitive material, as long as they have checked their privacy setting.

## The features that matter for a small business

### Projects: give Claude your business context

Projects are the single most useful feature for most small businesses. A project is a workspace where you keep related chats together with reference documents and standing instructions. For example, a "Quotes" project might hold your price list, three good past quotes, your terms of trade and an instruction like "write in plain NZ English, itemise labour and materials, never invent prices".

Every chat in that project starts with that context, so the output is consistent and you stop re-explaining your business. Projects are also a natural way to share good setups across a team.

### Connectors: working with your existing tools

Connectors let Claude read from, and in some cases act in, the other tools you use. [Claude's connectors directory](https://claude.com/connectors) includes Google Workspace (Gmail, Drive and Calendar), Microsoft 365 (Outlook, SharePoint, OneDrive and Teams), HubSpot and Shopify, among many others.

That means Claude can, for instance, find the relevant email thread and draft a reply, pull figures from a spreadsheet in Drive, or summarise recent activity on a HubSpot deal. Two cautions:

- **Connect only what each task needs.** If a workflow only needs one shared folder, don't connect the whole drive. Access can be revoked at any time, and it's worth reviewing who has connected what.
- **Check what isn't there.** We couldn't confirm an official Xero connector at the time of writing. Xero data can still be used via Xero's own API or an automation platform such as Zapier, Make or n8n, but that needs more careful setup.

### Artifacts and files

Claude can produce documents, tables and simple tools in a side panel, and work with files you upload (PDFs, spreadsheets, images). This is handy for things like turning a supplier price list into a clean table or drafting a one-page policy you then refine.

## Privacy and the NZ Privacy Act

Using an overseas AI tool doesn't change your obligations. The [Office of the Privacy Commissioner says the Privacy Act 2020 applies to generative AI](https://www.privacy.org.nz/resources-and-learning/a-z-topics/ai/generative-artificial-intelligence/) and expects businesses to think through privacy before they deploy it, including considering a privacy impact assessment. Information Privacy Principle 12 also covers sending personal information overseas, which is relevant for any cloud AI service.

Privacy is a real worry for business owners, not just a box to tick: in Xero's 2026 research, [data privacy and security was the top reason Kiwi SMEs gave for not using AI more (40%)](https://blog.xero.com/nz/data-insights/kiwi-sme-ai-adoption-research/).

A practical checklist:

1. **Use a business plan** for anything involving business or customer information, so the business owns the accounts.
2. **Write a one-page AI use policy**: which tools are approved, what must never be pasted in (for example bank details, health information, anything a customer told you in confidence), and who reviews what.
3. **Keep customer personal information out** unless you have a lawful basis and your privacy notice covers it.
4. **Use least-privilege connectors** and review them every few months.
5. **Keep a person in the loop** for anything sent to customers, anything financial, and anything clinical. MBIE's [Responsible AI Guidance for Businesses](https://www.mbie.govt.nz/business-and-employment/business/support-for-business/responsible-ai-guidance-for-businesses) recommends human oversight in proportion to the risk.

## Five starter workflows for Kiwi teams

These are good first uses because they are frequent, easy to check, and low risk when a person reviews the output.

**1. Quote and proposal drafts.** Set up a "Quotes" project with your price list, terms and a few strong past quotes. Paste in site notes or a call summary and ask for a draft in your format. You check every price before it goes out.

**2. Inbox triage.** With the Gmail or Outlook connector, ask Claude each morning to list emails that need a reply today and draft responses for the routine ones. Nothing sends without you.

**3. Meeting notes into actions.** Paste a transcript or your rough notes and ask for a summary, decisions and a dated action list. If you use HubSpot, those actions can be logged against the deal.

**4. Review and enquiry replies.** Keep a "Customer replies" project with your tone guide and common answers (hours, service areas, pricing bands). Claude drafts replies; you edit and post.

**5. An internal procedures helper.** Load your procedures, checklists and FAQs into a project so staff can ask "how do we handle a warranty claim?" and get an answer grounded in your own documents. Keep the documents current, because the answers are only as good as the source.

## Setting realistic expectations

Claude will save time, but it won't run your business. The most careful independent research we know of, from the Federal Reserve Bank of St. Louis, found that [generative AI users save on average about 5.4% of their work hours, roughly 2.2 hours a week](https://www.stlouisfed.org/on-the-economy/2025/feb/impact-generative-ai-work-productivity). Targeted workflows like the five above can do better for specific tasks, so time a task before and after and judge on the result.

Claude will also sometimes be confidently wrong. Treat its output as a strong first draft from a capable new team member: useful, fast, and always checked.

## Getting set up properly

You can absolutely start on your own with one project and one workflow. If you'd like help choosing the plan, connecting Claude safely to Google Workspace or Microsoft 365, and training your team, that's the core of Scalr's [AI consulting for NZ small businesses](/v3/ai-consulting). We don't claim any partnership with Anthropic; we recommend tools on fit, and you own every account. For a wider view of how other Kiwi businesses are using AI, see [how NZ small businesses use AI in 2026](/v3/article/how-nz-small-businesses-use-ai).

If you'd like a hand working out where Claude fits in your business, [book a free AI audit call](/v3/contact).
