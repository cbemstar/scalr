---
title: "Is client info safe in ChatGPT or Claude? An NZ guide"
slug: client-info-chatgpt-claude-safe-nz
description: "Which ChatGPT, Claude, Copilot and Gemini plans train on your data, the settings to change, and what the NZ Privacy Act expects of your business."
date: 2026-12-25
updated: 2026-12-25
author: "Karan — Scalr"
category: "AI tools"
targetKeyword: "is chatgpt safe"
secondaryKeywords:
  - is chatgpt safe for confidential information
  - can you put confidential information in claude
  - chatgpt privacy
  - ai privacy act nz
cover: /v4/visuals/article-claude-business.png
coverAlt: "An AI-drafted reply waiting for a person to approve it"
faq:
  - q: "Does ChatGPT train on what I type?"
    a: "On the personal plans (Free, Plus and Pro), OpenAI says data sharing is on by default, so your chats can be used to improve its models unless you turn off Improve the model for everyone under Settings, Data controls. On ChatGPT Business, Enterprise and the API, OpenAI says it does not train on your content by default."
  - q: "Is Claude safer than ChatGPT for client information?"
    a: "Not in itself. Both companies say they don't train on their business plans (ChatGPT Business, Claude Team and Enterprise) by default, and both let personal-plan users switch training off. The plan and settings you choose matter far more than the brand."
  - q: "Is Microsoft Copilot safe for client data?"
    a: "When you sign in to Microsoft Copilot Chat with your work Microsoft 365 account, Microsoft says enterprise data protection applies and your prompts and responses aren't used to train its foundation models. Look for the green shield at the top of the chat. The consumer Copilot you use with a personal Microsoft account works under different terms."
  - q: "Is it illegal to put customer information into ChatGPT in New Zealand?"
    a: "Not automatically. The Privacy Act 2020 applies to AI tools, so you need to keep the information secure, use it only for the purpose you collected it, and be careful about sending it to an overseas provider that uses it for its own purposes, such as training. The Privacy Commissioner says not to enter personal information unless you've confirmed the provider won't retain or disclose it."
  - q: "What should staff never paste into an AI tool?"
    a: "As a simple rule: bank and card details, IRD numbers, passwords, health information, anything about children, and anything a client told you in confidence. Use only the business account, take names out where you can, and have a person check everything before it goes to a client."
status: published
placeholder: false
---

Yes, it can be safe, but only if two things are true: you're on a business plan (or a work account) where the provider doesn't train on your data by default, and a person checks the output before it goes anywhere. On a free or personal account with the default settings, treat it as **not safe** for client information.

This guide shows which ChatGPT, Claude, Microsoft Copilot and Gemini plans train on your data, the settings to change today, a short rule for staff, and what New Zealand's Privacy Act 2020 actually asks of you. Everything here was checked against the vendors' own help pages and the Privacy Commissioner's guidance in December 2026. These settings change often, so check them again before you rely on them.

## Which plans train on your data, and which don't

The question that matters isn't "ChatGPT or Claude?". It's **which plan, and which terms**. Every major provider has a personal tier, where your chats can be used to improve its models, and a business tier, where they aren't by default.

![Two cards side by side: a personal plan, where your chats can be used to train models and which isn't for client files, and a business plan, where chats aren't used for training by default and which is safer for client work](/v4/visuals/posts/client-info-plans.png)

| Tool | Personal plans | Business plans and work accounts |
|---|---|---|
| **ChatGPT** | Free, Plus and Pro: [data sharing is on by default](https://help.openai.com/en/articles/7730893-data-controls-faq). You can turn it off. | Business, Enterprise and the API: [not used to train OpenAI's models by default](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-impro). A [data processing addendum](https://openai.com/enterprise-privacy/) is available. |
| **Claude** | Free, Pro and Max: [used for training only if you allow it](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training). If you do, data can be kept in de-identified form [for up to 5 years](https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data). | Team, Enterprise and the API: [not used for training by default](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training). For Team and Enterprise, your business is the controller and [Anthropic acts as a processor](https://privacy.claude.com/en/articles/9267385-does-anthropic-act-as-a-data-processor-or-controller). |
| **Microsoft Copilot** | Consumer Copilot with a personal Microsoft account: [conversations can be used for training unless you opt out](https://support.microsoft.com/topic/privacy-faq-for-microsoft-copilot-27b3a435-8dc9-4b55-9a4b-58eeb9647a7f). | Copilot Chat signed in with a work account: [enterprise data protection applies, and prompts and responses aren't used to train foundation models](https://learn.microsoft.com/en-us/copilot/privacy-and-protections), at no extra cost. |
| **Google Gemini** | Personal Google account: [chats are used to train Google's AI models while the Chat content setting is on](https://support.google.com/gemini/answer/13594961), which it is [by default for over-18s](https://support.google.com/gemini/answer/13278892). Some chats are also read by human reviewers. | A qualifying Google Workspace edition: content is [not human reviewed or used for model training outside your domain without permission](https://knowledge.workspace.google.com/admin/generative-ai/generative-ai-in-google-workspace-privacy-hub). |

There's one catch. Clicking thumbs up or thumbs down sends feedback, and feedback is treated differently. On ChatGPT's personal plans, OpenAI says [the whole conversation linked to that feedback may be used for training](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-impro), even if you've opted out (on its business plans, it says feedback doesn't permit training). Anthropic says it [stores the related conversation for up to 5 years](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training), even on business plans. Tell staff not to rate chats that contain client details.

### Why training is the part to worry about

Once text is used to train a model, it's hard to take back. Anthropic, for example, says that turning training off later [doesn't remove your data from models already trained](https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data). Researchers have also shown that language models can memorise and repeat parts of their training data. A peer-reviewed study [extracted hundreds of verbatim passages from GPT-2](https://www.usenix.org/conference/usenixsecurity21/presentation/carlini-extracting), including publicly available names, phone numbers and email addresses that appeared in just one document in its training data. That was an older model, attacked deliberately, and providers now take steps to reduce it. Nobody can tell you the odds that your client's details would ever resurface. Keeping them out of training data in the first place is the simple fix.

## The settings to change today

If anyone in your business uses a personal account for work, these are the switches to check. They take a couple of minutes each.

![A data controls settings screen with the option to use chats to train models switched off, chat history left on, and a temporary chat option for one-off sensitive tasks](/v4/visuals/posts/client-info-settings.png)

**ChatGPT (personal account).** Go to Settings, Data controls and turn off **Improve the model for everyone**. Your chat history stays. For a one-off sensitive task, use a [Temporary chat](https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt): it isn't used for training, but OpenAI may still keep a copy for up to 30 days for safety reasons.

**Claude (personal account).** Go to Settings, Privacy and turn off the [model improvement toggle under "Help improve our AI models"](https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings). Incognito chats are [not used for training](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training), even if the toggle is on.

**Claude Team or Enterprise (business account).** Owners can stop staff sending feedback with the **Rate chats** setting under [Organization settings, Data and Privacy](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training).

**Microsoft Copilot.** If you have Microsoft 365 for business, sign in to Copilot Chat with your **work** account and check for the [green shield next to New Chat](https://learn.microsoft.com/en-us/copilot/privacy-and-protections). The shield shows enterprise data protection is on. If you don't see it, you may not be signed in with your work account, so check before pasting anything.

**Gemini (personal account).** Go to Settings, Gemini History and untick [**Chat content**](https://support.google.com/gemini/answer/13278892), or use a temporary chat. With Chat content off, Google says [future chats aren't used to train its AI models unless you send feedback](https://support.google.com/gemini/answer/13594961), but they can still be reviewed by people and used to improve its services in other ways. Temporary chats aren't used for training, but they're kept for around two months. On a Google Workspace business account, the Workspace protections in the table apply.

### A note on connectors

Connecting AI to your other tools adds another layer. Xero's [official, read-only connector for Claude](https://claude.com/connectors/xero) was added to Claude's directory in April 2026. It can report on your profit and loss, cash, invoices and bills, but it can't change anything in Xero. Xero says [connector data isn't used to train Anthropic models, but your Claude plan and settings control how the conversation itself is used](https://www.xero.com/ai-in-accounting/claude). The connector doesn't fix a personal account with training switched on. Pick the plan first, then connect.

## What the Privacy Act actually asks of you

This is a plain-English summary, not legal advice. If you handle health, financial or other sensitive information, get proper advice.

**The Act applies to AI tools.** The Office of the Privacy Commissioner (OPC) says plainly that [the Privacy Act applies to everyone using AI tools in New Zealand](https://www.privacy.org.nz/resources-and-learning/a-z-topics/ai). The Information Privacy Principles (IPPs) that matter most day to day are:

- **IPP 5 (security):** you must keep personal information secure, and the OPC says that [includes prompts](https://www.privacy.org.nz/resources-and-learning/a-z-topics/ai).
- **IPP 8 (accuracy):** take reasonable steps to check information is accurate before you use it. AI output can be confidently wrong.
- **IPP 10 and 11 (use and disclosure):** use information only for the purpose you collected it, and disclose it only where the Act allows.
- **IPP 12 (sending it overseas):** you can [disclose personal information to an organisation outside New Zealand](https://www.privacy.org.nz/privacy-principles/12) only if, for example, it's subject to the Privacy Act, it has comparable safeguards (such as under a contract with you), or the person has authorised it after being told it may not be protected to the same standard.

**Why the plan matters legally.** Using an overseas cloud provider [isn't a "disclosure" under IPP 12](https://www.privacy.org.nz/assets/New-order/Your-responsibilities/Sending-information-overseas/2020-10-23-Principle-12-Guidance-A715314.pdf) as long as the provider only stores or processes your information on your behalf and doesn't use it for its own purposes. The OPC's guidance on third-party providers gives [AI training as an example of a provider using information for its own purposes](https://www.privacy.org.nz/assets/New-order/Resources-/Publications/Guidance-resources/2024-11-21-s11-third-party-providers.pdf). When that happens, sharing the information can be a disclosure, and IPP 11 and IPP 12 come into play. On our reading, that's the legal reason a business plan with training off by default is the safer choice. It's also why the vendors' own wording ("processor", "data processing addendum") matters.

**What the Privacy Commissioner expects.** The OPC's [generative AI guidance](https://www.privacy.org.nz/resources-and-learning/a-z-topics/ai/generative-artificial-intelligence/) sets out its expectations. Scaled down to a small business, they are:

- Make a deliberate decision, at the top, to use the tool, with the risks considered.
- Do a privacy impact assessment first. For a simple project this can be a couple of pages, and the OPC has a free [toolkit](https://www.privacy.org.nz/responsibilities/privacy-impact-assessments/).
- Be open with clients about how and when you use AI, where it affects them or their information.
- Have a person review AI output before you act on it.
- Don't enter personal or confidential information unless it's been explicitly confirmed that the provider won't retain or disclose it. Otherwise, strip out anything that identifies people.

**If something goes wrong.** A privacy breach includes personal information being disclosed accidentally or without authorisation. If one is likely to cause someone serious harm, it's a notifiable breach. You must [tell the Privacy Commissioner as soon as practicable](https://www.legislation.govt.nz/act/public/2020/31/en/2026-09-23) and, unless an exception applies, notify the people affected. As a guide, the OPC [expects to hear within 72 hours](https://www.privacy.org.nz/responsibilities/poupou-matatapu-doing-privacy-well/breach-management/) of you becoming aware it's a notifiable breach, and failing to notify the Commissioner without a reasonable excuse is an offence with a fine of up to $10,000. If a staff member pastes sensitive client details into a personal account with training on, don't ignore it. Delete the chat, turn training off, and assess whether it's likely to cause serious harm.

## A one-page rule for staff

Most problems won't come from the tool. They'll come from someone in a hurry pasting the whole client file. Across seven countries, the OECD found that [a third or fewer of SMEs using generative AI had set internal guidelines](https://www.oecd.org/en/publications/2025/11/generative-ai-and-the-sme-workforce_83bafdfb.html). A short, clear rule beats a long policy nobody reads. Something like this:

1. **Use the business account only.** Never paste client information into a personal AI account.
2. **Never paste:** bank or card details, IRD numbers, passwords or logins, health information, anything about children, or anything a client told you in confidence.
3. **Take names out where you can.** "Client A, a builder in Rolleston" is usually enough for a good draft.
4. **Don't rate chats** (thumbs up or down) that contain client details.
5. **AI drafts, a person approves.** Nothing goes to a client, and no decision about a person is made, until someone has checked it.
6. **If you slip up, say so straight away.** Tell the owner the same day so it can be dealt with. Nobody gets in trouble for reporting it.

![A one-page AI rule for staff: never paste bank or card details, IRD numbers, passwords, health information, anything about children or client confidences; use the business account only, take names out, and have a person approve before anything goes](/v4/visuals/posts/client-info-staff-rule.png)

## AI drafts, a person approves (and make the check real)

"A human reviews it" is the OPC's expectation and the core of how Scalr sets things up. But a quick glance isn't a review. People tend to go along with what a machine suggests, an effect called **automation bias**. In one [peer-reviewed experiment](https://pubs.rsna.org/doi/10.1148/radiol.222176), radiologists rated mammograms with help from what they were told was an AI system. The least experienced readers got about 80% right when the suggestion was correct, but under 20% when it was wrong. For the most experienced, it was 82% against 45.5%. That was 27 specialists on a very different task, so read it as a warning rather than a measure of what happens in your office. A [systematic review of 35 studies](https://doi.org/10.1007/s00146-025-02422-7) found the same tendency across fields, and concluded that getting reviewers actively engaged in checking is the most practical fix.

In practice, give the person approving a short checklist for each kind of draft:

- Are the names, numbers, dates and prices right?
- Does it promise anything we haven't agreed to?
- Is there any client information that shouldn't be there?
- Does it sound like us?

![An AI-drafted reply marked not sent yet, next to a checklist to tick before approving: names, numbers, dates and prices are right, it promises nothing you haven't agreed, no client info that shouldn't be there, and it sounds like you](/v4/visuals/posts/client-info-review-checklist.png)

## How common is this worry?

If you're uneasy, you're in good company. The best evidence agrees that privacy and security are among the main reasons businesses hold back on AI:

- **Xero (NZ, 2026):** [data privacy and security concerns (40%) were among the top reasons](https://www.xero.com/nz/media-releases/techweek-nz-barriers-preventing-kiwi-sme-ai-adoption) small and medium businesses gave for not using AI, or not using it more. This was Xero's research on 1,081 of its own NZ customers, so it's useful but it isn't a national sample.
- **Stats NZ and MBIE (NZ, 2026):** in the official [Survey of Business Operations](https://www.mbie.govt.nz/dmsdocument/32796-survey-of-business-operations-2026-summary-report-artificial-intelligence-pdf), 28% of businesses named security concerns as a barrier to adopting AI, second only to a lack of skills (44%). The figure was 46% in healthcare and 45% in professional services. The report says the concern centres on liability, data sovereignty, client information and "uncertainty about where information goes once uploaded". It's a strong survey, but it only covers businesses with six or more staff.
- **OECD (seven countries, 2024 survey):** among SMEs not using generative AI, [52% were concerned about what happens to the information fed into it](https://www.oecd.org/en/publications/2025/11/generative-ai-and-the-sme-workforce_83bafdfb.html). New Zealand wasn't one of the countries surveyed.

The direction is consistent across all three: the worry is common, and it's reasonable. The answer isn't to avoid AI. It's to choose the right plan and settings, and set a simple rule.

## Which plan for a small team?

As a rule of thumb:

- **If you already pay for Microsoft 365 or Google Workspace for business,** start with the AI that comes with your work account (Copilot Chat, or Gemini if your Workspace edition includes it). The data protections in the table apply, and there may be nothing new to buy to get started.
- **If your team prefers ChatGPT or Claude,** pay for the business plan (ChatGPT Business, or Claude Team) rather than letting staff use personal accounts. Then the business owns the accounts, controls who has access, and gets the business data terms.
- **A personal plan with training turned off** is fine for one person working with material that isn't sensitive. It isn't the place for client files.

Prices change often, so check each vendor's pricing page rather than relying on an article.

## Getting it set up properly

You can do everything in this guide yourself in an afternoon: pick the plan, check the settings, and share the one-page rule with your team. If you'd also like AI doing real work behind the scenes, such as drafting quotes, replies and follow-ups for someone to approve, that's what Scalr sets up. For ideas on where to start, see [how NZ small businesses are using AI](/blog/how-nz-small-businesses-use-ai).

Not sure where to start? The 4-minute [Start here questionnaire](/start) asks where your week goes and which tools you use, and suggests likely first jobs straight away. If you'd rather talk it through, [book a free 30-minute intro call](https://calendar.app.google/3A5A69R758LvCzzB8) or [send a message](/contact).

*How this was written: AI tools helped research the vendor policies and draft this article. Every claim links to its source and was checked in a separate fact-check, and Karan approved it before it was published. Vendor settings change often, so it was checked on 10 December 2026.*
