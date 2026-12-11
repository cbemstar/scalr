# Brief: Is client info safe in ChatGPT or Claude? An NZ guide

- **Article:** `content/articles/client-info-chatgpt-claude-safe-nz.md` (status: draft, 10 December 2026)
- **Replaces:** `anthropic-claude-for-business-nz` (deleted). That article's fact-check (`docs/seo/fact-checks/anthropic-claude-for-business-nz.md`) is kept for its history. Its Xero connector error is fixed here: Xero's official, read-only Claude connector was added in April 2026.
- **Problem map:** problem 6, "Is it safe to put client information into ChatGPT?" (`docs/seo/research/problem-map.md`)
- **Sources:** `docs/seo/research/sources/client-info-chatgpt-claude-safe-nz.md`
- **Status:** drafted. Waiting for Karan's answers to the placeholders. Needs an independent fact-check (rule 4) before review.

## 1. Who it's for, and the question it answers

An NZ small-business owner (1–20 staff), or the office manager, whose team already uses ChatGPT, Claude, Copilot or Gemini, sometimes with client or customer details. They're uneasy and want a straight answer: *is it safe and legal, which plan should we be on, what do we switch off, and what do we tell staff?*

## 2. What the top results say, and what they miss

Checked 10 December 2026 (SerpKite, Google NZ: "is it safe to put client information into chatgpt"; earlier research is in `research/2026-12/search-demand.md`):

- **What ranks:** Reddit threads, US and UK security vendors (Proton, ESET, Norton, ramsac), and a new wave of late-2026 "plan + settings" answer pages. These come from an Australian consultant (citing the OAIC), a UK GDPR guide (simplish.ai) and several AI agencies.
- **What they do well:** the newer pages now make the "it depends on the plan" point, so that alone is no longer a gap.
- **What's still missing for an NZ reader:**
  - None ties the advice to the **NZ Privacy Act 2020**. In particular, they miss the s11 / IPP 12 point that a provider using your data for training can turn processing into a *disclosure*. That's the legal reason the plan matters.
  - None covers the OPC's specific expectations, or **notifiable breaches** (as soon as practicable, the 72-hour expectation, the $10,000 offence).
  - Few cover Copilot and Gemini work accounts alongside ChatGPT and Claude. Most NZ firms already pay for Microsoft 365 or Google Workspace.
  - None mentions the **feedback (thumbs up/down) loophole**, or **automation bias**. "A human reviews it" is treated as a full fix.
  - The NZ results ("ai privacy act nz small business") are fragmented: an OIA PDF, law-firm notes and AI-agency checklists, none with settings.

## 3. Original angle

- **What the article offers now:** an NZ-law reading of "which plan, which settings", a short staff rule, and "AI drafts, a person approves" with a real check. This method is Scalr's own and is already stated on the site.
- **Needs Karan (placeholders in the draft):**
  1. Which settings he checks or changes first when setting a business up, and which one people get wrong most.
  2. A real (anonymised) near-miss: someone pasting what they shouldn't, or nearly sending a wrong AI draft.
  3. Which plan he puts 3–10-person NZ clients on, and whether he steers Microsoft 365 shops to Copilot.
- Don't write any of this as his experience until he answers.

## 4. Sources it relies on (primary)

1. **Vendor docs:** OpenAI help centre and Enterprise privacy page; Anthropic Privacy Center; Microsoft Learn (enterprise data protection) and Microsoft Support (Copilot privacy FAQ); Google Workspace Privacy Hub and Gemini Apps Privacy Hub.
2. **Office of the Privacy Commissioner:** *AI and the IPPs* (September 2023), the generative AI expectations, IPP 12 guidance (2020), third-party providers / s11 guidance (November 2024), and the breach-management page.
3. **Privacy Act 2020** (legislation.govt.nz): ss 113–118, notifiable breaches.
4. **Survey evidence:** Xero NZ media release (18 May 2026); MBIE/Stats NZ SOBO 2026 AI summary report; OECD *Generative AI and the SME Workforce* (November 2025).
5. **Peer-reviewed:** Carlini et al. 2021 (training-data extraction); Dratsch et al. 2023 and Romeo and Conti 2025 (automation bias).

## Notes for the fact-checker

- Vendor settings and labels change often. Check every setting path on the day of publishing.
- The Gemini consumer setting is called "Keep Activity" in the Privacy Hub. One Gemini help page describes "History" and "Chat content including text & attachments" instead. Confirm the current label.
- Microsoft's consumer Copilot app changed in 2026. The article deliberately gives no menu path for the consumer opt-out.
- The breach paragraph says a paste into a training-on personal account *may* be a breach. That's our reading, not OPC wording. Keep it hedged.
