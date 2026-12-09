/**
 * "Start here" answers → the visitor's first wins and Karan's pre-call brief. Rules only (no AI
 * call): deterministic, free, and nothing leaves Vercel + Resend.
 *
 * Shared by the form (client: first wins) and /api/start (server: validation + brief).
 */
import { z } from "zod";

import { startQuestions as Q, wins } from "@/content/v4/start";

const ids = <T extends readonly { id: string }[]>(opts: T) =>
  opts.map((x) => x.id) as [string, ...string[]];
const one = (opts: readonly { id: string }[]) => z.enum(ids(opts));
const many = (opts: readonly { id: string }[], min = 0, max = opts.length) =>
  z
    .array(z.enum(ids(opts)))
    .min(min)
    .max(max);

export const startSchema = z.object({
  industry: one(Q.industry.options),
  team: one(Q.team.options),
  drains: many(Q.drains.options, 1, Q.drains.max),
  hours: one(Q.hours.options),
  email: one(Q.email.options),
  accounts: one(Q.accounts.options),
  jobs: many(Q.jobs.options),
  ads: one(Q.ads.options),
  ai: one(Q.ai.options),
  worries: many(Q.worries.options),
  wish: z.string().trim().max(1000).optional().default(""),
  timing: one(Q.timing.options),
  budget: one(Q.budget.options),
  name: z.string().trim().min(1).max(200),
  contactEmail: z.string().trim().email().max(320),
  business: z.string().trim().max(200).optional().default(""),
  website: z.string().trim().max(300).optional().default(""),
  phone: z.string().trim().max(50).optional().default(""),
  /** Honeypot. */
  company: z.string().max(500).optional().default(""),
});

export type StartAnswers = z.infer<typeof startSchema>;

const label = (opts: readonly { id: string; label: string }[], id: string) =>
  opts.find((x) => x.id === id)?.label ?? id;
const labels = (
  opts: readonly { id: string; label: string }[],
  list: string[],
) => (list.length ? list.map((id) => label(opts, id)).join(", ") : "—");

/** The visitor's first wins, in the order they picked their time drains. */
export function firstWins(drains: string[]) {
  return drains.map((d) => wins[d]).filter(Boolean);
}

type Brief = {
  score: number;
  fit: "Strong" | "Possible" | "Weak";
  plan: string;
  subject: string;
  sections: { title: string; lines: string[] }[];
};

export function buildBrief(a: StartAnswers): Brief {
  // Fit: is there enough admin pain, team and budget for paid help to pay off?
  let score = 0;
  score += { solo: 5, "2-5": 20, "6-20": 25, "20+": 15 }[a.team] ?? 0;
  score += { "<5": 0, "5-10": 15, "10-20": 25, "20+": 25 }[a.hours] ?? 0;
  score +=
    { "<500": 0, "500-1000": 15, "1000-2000": 25, "2000+": 25, unsure: 10 }[
      a.budget
    ] ?? 0;
  score += { now: 15, soon: 10, exploring: 0 }[a.timing] ?? 0;
  score += Math.min(a.drains.length, 3) * 3 + (a.wish ? 1 : 0);
  score = Math.min(100, score);
  const fit = score >= 65 ? "Strong" : score >= 40 ? "Possible" : "Weak";

  const marketing = a.ads !== "no" || a.drains.includes("content");
  const plan =
    a.budget === "<500"
      ? "Audit only, or point them to a self-serve tool (they may not need ongoing help)"
      : a.budget === "2000+" && marketing
        ? "Partner ($3,200/mo)"
        : (a.budget === "1000-2000" || a.budget === "2000+") && marketing
          ? "Growth ($1,950/mo)"
          : "Essentials ($790/mo), starting with the audit";

  const tools: string[] = [];
  if (a.email === "microsoft")
    tools.push(
      "Microsoft 365: compare Copilot with ChatGPT Business / Claude Team for them.",
    );
  if (a.email === "google")
    tools.push(
      "Google Workspace: ChatGPT Business or Claude Team with the Gmail and Drive connectors; check Gemini is included in their plan.",
    );
  if (a.accounts === "xero")
    tools.push(
      "Xero: the official Xero connector for Claude (April 2026) could cover reporting and invoice reminders.",
    );
  if (a.accounts === "myob" || a.accounts === "quickbooks")
    tools.push(
      `${label(Q.accounts.options, a.accounts)}: check its current AI and automation integrations before the call.`,
    );
  if (a.jobs.some((j) => ["tradify", "servicem8", "fergus"].includes(j)))
    tools.push(
      "Job management app: check its Zapier/Make triggers for quotes and job completion.",
    );
  if (a.jobs.includes("head"))
    tools.push(
      "Jobs live in their head or on paper: a simple shared list may be the first win before any AI.",
    );
  if (a.ads === "yes")
    tools.push(
      "Running Google Ads: ask for read access and check conversion tracking before the call.",
    );
  if (a.ads === "stopped")
    tools.push(
      "Stopped Google Ads: ask why; likely no tracking or the wrong campaign type.",
    );

  const talk: string[] = [];
  if (a.worries.includes("privacy"))
    talk.push(
      "Privacy: business plans with training off, accounts in their name, they approve everything. Mention the Privacy Act stays their responsibility and you act for them.",
    );
  if (a.worries.includes("wrong"))
    talk.push(
      "Accuracy: nothing sends without their yes; show the approval step.",
    );
  if (a.worries.includes("robot"))
    talk.push(
      "Sounding like a robot: show a generic draft next to one set up on their own emails and quotes.",
    );
  if (a.worries.includes("time"))
    talk.push(
      "Setup time: you do it; about two hours of their time in month one.",
    );
  if (a.worries.includes("cost"))
    talk.push(
      "Cost: work out the hours with their own numbers; month to month.",
    );
  if (a.worries.includes("start"))
    talk.push(
      "Where to start: the audit gives a ranked list they can use with or without you.",
    );
  if (a.ai === "stalled")
    talk.push(
      "AI didn't stick before: ask what they tried and why it stopped (usually a blank chat box with no trigger).",
    );
  if (a.industry === "health" || a.industry === "professional")
    talk.push(
      "Sensitive data sector: confirm what client information is involved before suggesting tools.",
    );

  const questions = [
    ...a.drains.map((d) => wins[d]?.check).filter(Boolean),
    "Walk me through last week: where did the time actually go?",
    "What's an hour of your time worth to the business?",
  ];

  const prep = [
    "Look at their website and Google reviews.",
    `Prepare one worked example for "${wins[a.drains[0]]?.title ?? "their top time drain"}", drafted generically and then in their voice.`,
  ];

  const sections = [
    {
      title: "Snapshot",
      lines: [
        `${a.name}${a.business ? `, ${a.business}` : ""} · ${label(Q.industry.options, a.industry)} · team ${label(Q.team.options, a.team)}`,
        `Admin: ${label(Q.hours.options, a.hours)} hrs/week · timing: ${label(Q.timing.options, a.timing)} · budget: ${label(Q.budget.options, a.budget)}`,
        `Email ${a.contactEmail}${a.phone ? ` · phone ${a.phone}` : ""}${a.website ? ` · ${a.website}` : ""}`,
      ],
    },
    {
      title: "In their words",
      lines: [
        `Biggest time drains: ${labels(Q.drains.options, a.drains)}`,
        a.wish
          ? `One thing off their plate: “${a.wish}”`
          : "One thing off their plate: (left blank)",
        `AI so far: ${label(Q.ai.options, a.ai)} · worries: ${labels(Q.worries.options, a.worries)}`,
      ],
    },
    {
      title: "Tools",
      lines: [
        `Email ${label(Q.email.options, a.email)} · accounts ${label(Q.accounts.options, a.accounts)} · jobs ${labels(Q.jobs.options, a.jobs)} · Google Ads ${label(Q.ads.options, a.ads)}`,
        ...tools,
      ],
    },
    {
      title: "Likely first wins",
      lines: firstWins(a.drains).map((w) => `${w.title}: ${w.body}`),
    },
    {
      title: "Talking points",
      lines: talk.length ? talk : ["No particular worries raised."],
    },
    { title: "Questions to ask", lines: questions },
    { title: "Before the call", lines: prep },
  ];

  return {
    score,
    fit,
    plan,
    subject: `Start here: ${a.business || a.name} — ${fit} fit (${score}) · ${plan.split(" (")[0]}`,
    sections,
  };
}
