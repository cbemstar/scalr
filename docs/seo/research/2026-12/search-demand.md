# What NZ small-business owners search for: problem clusters

Research for Scalr's article plan, 9 December 2026. This is read-only research. Following
CONTENT_STANDARDS.md, search data is used here to learn what people need, not to chase volume.

**Sources:** OpenSEO (DataForSEO / Google Ads volumes; NZ = 2554, AU = 2036), plus SerpKite live
Google NZ results, People-also-ask (PAA) questions and autocomplete (country=nz).
**Notes on the numbers:** volumes are average monthly searches. "KD" is keyword difficulty from 0 to 100,
and "–" means no data. NZ volumes are tiny, and anything at 10–20/mo is close to noise, so AU
figures are given for scale. In general, AU is about 5–8x NZ for these terms. Volumes say *people ask
this*; they are not a target to hit.

**Credits:** OpenSEO is about 650–700 credits (2 research_keywords calls × 5 seeds, each about 54/seed,
plus 3 get_keyword_metrics calls). The tools did not return an exact total, so check the OpenSEO
dashboard. SerpKite used about 17 credits (13 searches and 7 autocompletes).

**Existing Scalr articles (rule 7: improve before adding):** `ai-consultant-small-business-nz`,
`anthropic-claude-for-business-nz`, `how-nz-small-businesses-use-ai`. Clusters 5 and 7 overlap
with these, so update those pages rather than writing new ones.

---

## Headline findings

1. **Hardly anyone searches for "AI for X". People search for the tool they've heard of
   ("claude vs chatgpt", "chatgpt business", "copilot vs chatgpt") or for the task or document ("quote
   template", "invoice template nz").** The problem-phrased queries ("how to save time on admin",
   "reply to enquiries faster") have almost no measurable NZ volume. Owners don't phrase the pain
   as a search. They search for a fix, a template or a tool name.
2. **The SERPs are crowded with brand-new NZ AI agencies.** Many pages are dated Oct–Dec 2026,
   look templated and target the same terms (receptionist, tradies, policy template, ChatGPT
   pricing NZ, AI consultant NZ). "NZ-specific" is no longer a gap by itself. What's still missing is
   **first-hand, honest, specific experience**: what actually happened, what it cost, what went wrong.
3. **Safety, privacy and "which plan" questions are the real decision blockers**, and they're
   where weak generic or US content ranks.

---

## Cluster 1: "Which AI tool should my business pay for?" (ChatGPT vs Copilot vs Claude, plans, NZ pricing)

**The situation:** the owner or manager already uses free ChatGPT personally. Staff are asking
for it, or Microsoft keeps pushing Copilot. They want to know which one to pay for, what it costs in
NZD incl. GST, and whether the business plan is worth it over Plus.

| Query | NZ vol | NZ KD | AU vol |
|---|---|---|---|
| claude vs chatgpt | 880 | 0 | 6,600 |
| is claude better than chatgpt | – | – | 2,400 |
| chatgpt business | 170 | 37 | 1,000 |
| copilot vs chatgpt | 140 | 1 | 880 |
| microsoft 365 copilot | 1,300 | 36 | – |
| chatgpt team | 40 | 85 | – |
| copilot business / microsoft copilot for business | 40 / 20 | – | – / 90 |
| claude for business | – | – | 320 |
| chatgpt plus nz price | 20 | – | – |
| chatgpt go vs plus | – | – | 880 |
| copilot vs chatgpt for business | 10 | – | 10 |

**Autocomplete (NZ):** chatgpt business pricing nz, chatgpt nz pricing, chatgpt nzd.
**PAA:** How much does ChatGPT cost for business use? How much does ChatGPT cost in New Zealand? Is
a ChatGPT Business subscription worth it? Is Copilot better than ChatGPT for work? Why do companies
use Copilot instead of ChatGPT? Is there a better AI than ChatGPT for business? Can I use ChatGPT
Business for personal use?

**Current top results (NZ):**
- *copilot vs chatgpt for business*: an IT MSP blog (gitbit), Reddit r/sysadmin, US vendor and MSP
  pages (redriver, copilot-experts.com with dubious "1.8s vs 3.4s" stats), Zapier. The results are
  generic and US-centric, with nothing NZ in the top 8.
- *chatgpt business pricing nz*: OpenAI's pricing and help pages, Capterra, then four or five NZ AI agency
  blogs (openclaws.nz, tryzee.co.nz, oxygenit, levystreet) with **conflicting NZD figures**
  (e.g. "Team about NZ$50/user" vs "Business NZ$33 annual / NZ$41 monthly, two-seat minimum"). They're
  likely to go stale quickly.

**Gap: strong.** Most pages compare features. Few say *"for a 3–10-person NZ business already on
Microsoft 365 / Google Workspace, here's what I'd buy and why"*. Karan sets these up for clients.
A decision guide based on the client's existing stack (M365 vs Google) with dated NZD prices would
beat the current results. Note that `anthropic-claude-for-business-nz` already exists, so this should be
a separate comparison/decision piece that links to it, or the Claude page should be expanded.

---

## Cluster 2: "Is it safe to put client or customer info into ChatGPT?" (privacy, Privacy Act, AI policy)

**The situation:** staff are already pasting emails, quotes and client details into free ChatGPT.
The owner (or an accountant or lawyer advising them) is uneasy and wants to know: is it legal, what
settings matter, and do we need a policy?

| Query | NZ vol | NZ KD | AU vol |
|---|---|---|---|
| privacy act 2020 (context; broad) | 3,600 | 0 | – |
| is chatgpt safe | 110 | 7 | 720 |
| chatgpt privacy | – | – | 110 |
| ai policy template | 10 | – | 50 |
| ai policy nz | 20 | – | – |
| is chatgpt safe for confidential information | 10 | – | – |
| responsible ai guidance for businesses | 10 | – | – |
| ai policy for small business | – | – | 10 |

**Autocomplete (NZ), "is it safe to use chatgpt for…":** work, business, sensitive data, confidential
information, personal information, finances, taxes, financial advice.
**Related:** "Is ChatGPT Plus safe for confidential information", "…Reddit".
**PAA:** What are 5 things I should never share with ChatGPT? Is it illegal to use ChatGPT for
business? Does NZ have AI legislation? What changes are being made to the Privacy Act in 2026?

**Current top results:**
- *is chatgpt safe for client data*: Reddit r/privacy, ESET, Proton (a competitor product pitch), Tech.co,
  Norton, YouTube, a UK MSP blog and a recent grux.io post. **There is no NZ or Privacy Act angle at all.**
- *ai privacy act nz small business*: a justice.govt.nz OIA PDF, a LinkedIn post, an AI agency blog
  (kiwigen), Sprintlaw (penalties), an Instagram reel, compliancekit, disrupt.co.nz checklist, and
  Downie Stewart (MBIE Responsible AI Guidance). It's fragmented, and nobody combines "which plan and
  settings" with "what the Privacy Act requires".
- *ai policy template small business nz*: digital.govt.nz (a public-sector template), plus 8+ free downloads
  from IT, HR and AI firms (Belton, Employment Hero, Business Canterbury at $95, newzealand.ai, Vemo,
  automateai, aitraining.co.nz, MyHR). **This is saturated, so another template won't add much.**

**Gap: strong for "is it safe / what do I actually change", weak for templates.** Karan can
write from what he does in client setups: which plan tier he puts clients on and why, the exact
settings he switches off, what he tells staff not to paste, and how that maps to the Privacy Act IPPs.
Primary sources are available (Privacy Commissioner AI guidance, MBIE Responsible AI Guidance for
Businesses, OpenAI and Anthropic data-use docs). This is a people-first piece that answers the actual
blocker. Fact-check rigour matters here (see rule 4).

---

## Cluster 3: "I'm missing calls and enquiries while I'm on the tools" (AI receptionist / answering, fast replies)

**The situation:** a tradie or small service business owner can't answer the phone on the job.
Leads go to voicemail or the next tradie, and replying to web enquiries happens at 9pm. They want to
know if an AI receptionist works, what it costs and whether customers hate it.

| Query | NZ vol | NZ KD | AU vol |
|---|---|---|---|
| ai receptionist | – | – | 1,000 (KD 25) |
| ai receptionist australia | – | – | 480 |
| ai answering service | 10 | – | 390 |
| ai receptionist for small businesses | 10 | – | 110 |
| ai receptionist for tradies | 10 | – | 70 |
| ai virtual receptionist / ai voice receptionist | – | – | 70 / 50 |
| best ai receptionist for small business | – | – | 40 |
| answering service nz | 20 | 32 | – |
| virtual receptionist nz / phone answering service nz | 10 / 10 | – | – |
| ai email reply / ai email assistant | 20 / 50 | – | – / 260 |
| fyxer ai (AI email triage) | – | – | 1,300 |
| how to reply to enquiries faster | ~0 | – | ~0 |

**Autocomplete (NZ), "ai receptionist…":** for small business, nz, for small business cost, cost,
price, reddit, for medical office, for dentist, for clinics. Related: "Free ai receptionist nz".
**PAA (enquiries):** How do I respond effectively to customer enquiries? How to reply to an enquiry
email?

**Current top results:**
- *ai receptionist nz*: almost all vendors. There's Capterra ×2, heyjodie (NZ$99/mo), lunacal listicle,
  talkify.nz (programmatic suburb×trade pages), intelliconnect explainer, flowstate.net.nz
  ("why a person should still book the job", which is the most honest one), dareena.ai, aiagency.nz.
- *how to reply to customer enquiries faster*: Zendesk, SuperOffice, desk365 (helpdesk and contact-
  centre content), Indeed templates. **Nothing is aimed at a 1–5-person business.**

**Gap: moderate to strong.** Lots of vendor pages, but no independent, non-selling view of
"should a tradie use an AI receptionist, a human answering service or a text-back plus a fast-reply
template?" Karan isn't a receptionist vendor, so he can be the neutral voice: the real failure
modes, NZ accents, booking vs message-taking, cost per captured job, and the simpler fix (missed-call
text-back plus a drafted reply) that often beats it. The "reply to enquiries faster" angle has no search
volume, but it's the same underlying problem. Fold it into this piece rather than writing a separate
article.

---

## Cluster 4: "Quoting and invoicing eat my evenings" (quote templates, chasing unpaid invoices)

**The situation:** a sole trader or tradie writes quotes at night in Word or Excel, forgets to
follow up, and chases late payers awkwardly. They're searching for a template or a script, not for "AI".

| Query | NZ vol | NZ KD | AU vol |
|---|---|---|---|
| invoice template nz | 1,300 | 0 | – |
| free invoice template nz | 480 | 0 | – |
| quote template | 320 | 0 | 1,900 |
| quote template nz | 70 | 0 | – |
| free quote template nz | 50 | 35 | – |
| builder / building quote template | 50 / 50 | – / 37 | – |
| construction quote template | 40 | 0 | – |
| how to write a quote | 30 | 49 | 170 |
| tradify / fergus (job mgmt software, brand) | 4,400 / 5,400 | – | – |
| job management software nz | 50 | 30 | – |
| unpaid invoice / overdue invoice | 20 / 20 | 38 / 39 | – |
| letter of demand nz | 20 | – | – |
| xero invoice reminders | 20 | – | – |
| chasing unpaid invoices / how to chase unpaid invoices | ~10 | – | 10 / 10 |
| can i charge interest on an unpaid invoice nz | 10 | – | – |
| ai quote generator | 10 | 38 | – |

**Autocomplete (NZ), "quote template…":** nz, free, word, excel, google docs, google sheets,
for construction, for business, generator.
**Related (tradie):** quote template nz tradie word / pdf / free download, building quote template nz.

**Current top results:**
- *quote template nz tradie*: Xero, Tradify, Reckon (software vendors giving away templates as lead
  magnets), business.govt.nz "How to prepare a quote" (strong, official), plus generators
  (smoothledger, inv24, iluratechnology GST calculator) and an agency blog (hyperdigital). **It's well served.**
- *chasing unpaid invoices nz*: Prospa (lender), law firms (Glaister Keegan, Blackhawk, Sprintlaw
  letter of demand, Norling Law FB post), a 2013 marketing blog, nzcashflow. These are mostly the legal
  end, with little on the *system* that stops invoices going overdue (Xero reminders, wording that works,
  deposit terms).

**Gap: templates are saturated, but the process is not.** Don't make another template. The
people-first angle is "how I'd set up quoting and payment follow-up so it runs itself": Xero or
Tradify reminders, an AI-drafted first quote from site notes, deposit terms and the follow-up
sequence. It works only if Karan has a real client example. Search demand is template-led, so
this article would serve existing clients and prospects more than search.

---

## Cluster 5: "How can AI actually help a business like mine?" (industry-specific: tradies, accountants, real estate, lawyers)

**The situation:** the owner has heard "AI will save you hours" but can't picture it in their
trade. They search by profession, sometimes with fear ("will accountants be replaced by AI").

| Query | NZ vol | NZ KD | AU vol |
|---|---|---|---|
| ai for business | 140 | 45 | – |
| ai for accountants | – | – | 1,300 (KD 14) |
| ai accounting software | – | – | 260 |
| will accountants be replaced by ai | – | – | 90 |
| ai for lawyers | 40 | 26 | 320 |
| ai for tradies | 10 | – | 70 |
| ai for construction | 30 | – | – |
| ai for real estate agents | 10 | – | 50 |
| ai for small business | 20 | – | 210 |
| xero ai | 50 | – | 170 |
| ai for teachers (+ kuraplan, chalkie) | 50 (+110, 30) | – | – |
| ai tools for small business | 10 | – | 30 |

**Autocomplete (NZ):** how can ai help small businesses; do i need ai in my business; how to use ai
for marketing my business; how to use ai in accounting.
**PAA:** What AI is best for construction work? What is the best AI to use for real estate agents?
Is there a ChatGPT for real estate agents? Can I use ChatGPT for my small business?

**Current top results:**
- *ai for tradies nz*: 9 of 9 are NZ AI agencies or tool sellers (tradeflow.org.nz, automateai,
  openclaws, strideai, flowstate, enterprisedna, incendo, heyautomate "10+ hours a week") plus one
  **Reddit r/nzbusiness thread asking exactly this question**. The pages look alike, with hours-saved
  claims and no evidence.
- *ai for real estate agents nz*: **REA (Real Estate Authority) generative AI guidance ranks #1.**
  The rest are AI vendors (airealestate, levystreet, strideai, fiord), Rex CRM and MRI.
- *how to use chatgpt for small business*: OpenAI (official business page and "ChatGPT for small
  business program"), then generic listicles (Coursera, Bitdefender, Futurpreneur CA, m1-project).
  There's one NZ-ish result (theoruby).

**Gap: moderate.** This is crowded with lookalike agency pages. A page wins only with real specifics:
an anonymised client in one trade, the actual before/after workflow, and an honest "what didn't work".
The existing `how-nz-small-businesses-use-ai` article already targets this cluster, so **improve it**
with one or two real examples rather than writing per-industry pages. If Karan has a real accountant or
bookkeeper client story, "AI for accountants" has the most demand (AU 1,300) and low KD.

---

## Cluster 6: "I want help but don't know who to trust or what it costs" (AI consultant / training / automation agency)

**The situation:** the owner is ready to get help, is comparing consultants and agencies, and is
wondering about cost and whether training staff is better than buying tools.

| Query | NZ vol | NZ KD | AU vol |
|---|---|---|---|
| ai courses nz | 390 | 0 | – |
| ai consultant | 140 | 3 | 880 |
| ai training nz | 70 | – | – |
| ai automation agency | 50 | – | 480 |
| ai consultant nz | 40 | – | – |
| ai agency nz | 40 | – | – |
| ai automation nz | 40 | – | – |
| ai training for business / for small business | 10 / – | – | – / 10 |
| ai consultant australia | – | – | 90 |

**PAA:** How much does an AI consultant charge? Which AI agent is best for small business?
**Related:** ai consultant Christchurch, ai automation agency nz, ai agents nz, "ai consultant nz small
business reviews".

**Current top results (*ai consultant nz small business*):** 9 NZ consultancy homepages and service
pages (Matrix AI, Lumen, OxygenIT, Nelson AI, Ez-AI "fixed price from NZ$500, 18 builds on public record",
DataForge "AI consultants in NZ: a 2026 guide" with co-funding and Privacy Act info, Harkness AI, Wild
Interactive, AI Innovisory). These are commercial pages and very competitive for a newcomer.

**Gap: weak for an article.** This is a service-page job, not a blog job. `ai-consultant-small-
business-nz` already exists. The PAA "How much does an AI consultant charge?" is worth answering
honestly on that page or the pricing page with Karan's real price ranges. "ai courses nz" (390) is
the biggest NZ number in this research, but most searchers are likely individuals wanting a course, so
it's only relevant if Karan runs workshops.

---

## Cluster 7: Time-saving admin generally (low search, high relevance)

"how to save time on admin small business", "invoicing takes too long" and "how to reply to enquiries
faster" all have **no measurable volume in NZ or AU**. "small business admin" is AU 140 (KD 55, mostly
job-seeker or VA intent). The SERP for "how to save time on admin" is Reddit r/smallbusiness, an NZ
accountant blog (Blackburne Group), a Facebook group, and US VA and tool listicles, so it's weak.

This is the problem Scalr solves, but people don't search for it this way. Content here serves
**existing visitors, referrals and sales conversations**, not search. It's legitimate under the
people-first rules (write for the reader), but don't expect search traffic.

---

## Adjacent (Google Ads / tracking): checked briefly

google ads nz 390 (KD 0, CPC NZ$14), google business profile 8,100 (navigational), google tag
manager 2,900 (navigational), google ads agency nz 30, google ads for small business 30, "is google
ads worth it for small business" 10, "google ads not working" 10. There's not enough here to pick a cluster
without a SERP review. Most volume is navigational.

---

## Where Karan's first-hand experience would clearly beat what ranks

| Rank | Cluster | Demand (NZ / AU) | Weakness of current results | What only Karan can add |
|---|---|---|---|---|
| 1 | **Is it safe to put client data into ChatGPT/Claude? (NZ Privacy Act)** | small but steady; AU "is chatgpt safe" 720 | US security vendors and generic lists; no NZ law and settings combined | The exact plan and settings he sets for clients, what he tells staff, a real "near miss" if he has one |
| 2 | **ChatGPT vs Copilot vs Claude for a small NZ team (with NZD prices)** | "claude vs chatgpt" NZ 880 / AU 6,600; copilot vs chatgpt NZ 140 / AU 880 | US feature comparisons; NZ agency posts with conflicting, soon-stale prices | A stack-based recommendation (M365 vs Google shop) from real setups, dated prices |
| 3 | **Missed calls and slow replies: is an AI receptionist worth it for a tradie?** | AU "ai receptionist" 1,000 + 480 (AU-specific); NZ tiny | Almost all vendor pages; no neutral comparison | A non-vendor verdict, real cost per job, simpler alternatives he has set up |
| 4 | Quote and payment follow-up that runs itself | template terms are big (invoice template nz 1,300), but the process terms are tiny | Templates saturated; chasing content is legal or lender-led | A real setup (Xero/Tradify reminders + AI first-draft quote) |
| 5 | Improve existing "how NZ small businesses use AI" with real examples | "ai for business" NZ 140; "ai for accountants" AU 1,300 | Lookalike agency pages with unproven "10 hours a week" claims | Anonymised client before/after, honest failures |

**Avoid:** another AI policy template (8+ free NZ ones already), another quote or invoice template
(Xero, Tradify, Reckon, business.govt.nz own it), and per-industry or per-suburb pages (the programmatic
pattern competitors use).

**Questions to ask Karan before any of these (per rule 2):**
- Which AI plan and settings does he put clients on, and has he seen staff paste something they shouldn't?
- Does he recommend Copilot for M365 clients, or ChatGPT or Claude anyway? Why?
- Has any client tried an AI receptionist or a missed-call text-back? What happened?
- A real quoting or invoicing workflow he's automated, with rough time saved (his number, not invented)?
- Any real accountant or bookkeeper client example?
