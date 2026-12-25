/**
 * What the admin shows about a render job: its next step, its money, its activity and the trimmed
 * row the tables use. Pure functions over RenderJob, shared by the admin pages.
 */
import {
  balanceDue,
  DEPOSIT_PACKS,
  depositPaid,
  firstName,
  formatNzd,
  isPaid,
  packAmount,
  packLabel,
  type RenderJob,
} from "@/lib/v4/renders"

/** act: Karan's move · alert: a client is waiting on a reply · wait: the client's move · done. */
export type Tone = "act" | "alert" | "wait" | "done"
export type BadgeTone = "new" | "work" | "wait" | "done" | "alert" | "plain"
export type JobTab = "images" | "comments" | "money" | "files"
export const JOB_TABS: JobTab[] = ["images", "comments", "money", "files"]

export type NextStep<Tab extends string = string> = { text: string; tone: Tone; tab: Tab; go: string }

export const JOB_STATUS: Record<RenderJob["status"], { label: string; tone: BadgeTone }> = {
  received: { label: "New", tone: "new" },
  drafting: { label: "Drafting", tone: "work" },
  "in-review": { label: "Drafts ready", tone: "work" },
  "preview-sent": { label: "Preview sent", tone: "wait" },
  approved: { label: "Approved", tone: "wait" },
  paid: { label: "Paid", tone: "done" },
  delivered: { label: "Delivered", tone: "done" },
}

/** "23 Dec, 4:10 pm" in New Zealand time. */
export const when = (iso: string) =>
  new Date(iso).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

export function ago(iso: string, now = Date.now()) {
  const mins = Math.round((now - new Date(iso).getTime()) / 60000)
  if (mins < 60) return mins <= 1 ? "Just now" : `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 36) return `${hrs} hr${hrs === 1 ? "" : "s"} ago`
  const days = Math.round(hrs / 24)
  return days < 14 ? `${days} days ago` : new Date(iso).toLocaleDateString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short" })
}

/** "Builder plan", without the price that the full pack label carries. */
export const packName = (pack: RenderJob["pack"]) => packLabel[pack].replace(/\s*\(.*\)$/, "")

/** True when the client's latest comment has no reply from Karan after it. */
export const unanswered = (j: RenderJob) => (j.comments ?? []).at(-1)?.from === "client"

/** What the job needs next, who it's waiting on, and the tab of the job page that does it. */
export function nextStep(j: RenderJob): NextStep<JobTab> {
  // Comments stay open after payment and delivery, so a new one always comes first.
  if (unanswered(j)) return { text: "Reply to the client's comment", tab: "comments", tone: "alert", go: "Write a reply" }
  if (j.status === "delivered") return { text: "Delivered, nothing left to do", tab: "files", tone: "done", go: "See the files" }
  if (isPaid(j)) return { text: "Paid. Send the files and mark it delivered", tab: "files", tone: "act", go: "Go to files" }
  if (j.approvedAt) return { text: "Approved. Waiting on the client to pay", tab: "money", tone: "wait", go: "See the money" }
  if (j.deposit && !j.deposit.paidAt) return { text: "Waiting on the client's deposit", tab: "money", tone: "wait", go: "See the deposit" }
  if (!j.deposit && DEPOSIT_PACKS.includes(j.pack) && j.previews.length === 0)
    return { text: "Confirm the brief and ask for the deposit", tab: "money", tone: "act", go: "Ask for the deposit" }
  if (j.drafts.length === 0) return { text: "Make drafts or upload your renders", tab: "images", tone: "act", go: "Add images" }
  if (j.previews.length === 0 || j.status === "in-review")
    return { text: "Pick the previews and publish them", tab: "images", tone: "act", go: "Pick previews" }
  if (j.status === "preview-sent") return { text: "Waiting on the client's review", tab: "comments", tone: "wait", go: "See comments" }
  return { text: "Check the images", tab: "images", tone: "act", go: "Open images" }
}

export const needsYou = (tone: Tone) => tone === "act" || tone === "alert"

/** Price for the job in cents: what Karan set, else the pack price. */
export const totalOf = (j: RenderJob) => j.amount ?? packAmount[j.pack]

/** Money received, in cents, and whether any of it was a Stripe test payment. */
export function received(j: RenderJob) {
  const dep = depositPaid(j)
  const final = j.paidAt ? (j.paidVia === "stripe" ? (j.payment?.amount ?? 0) : Math.max((totalOf(j) ?? 0) - dep, 0)) : 0
  const test = j.deposit?.livemode === false || j.payment?.livemode === false
  return { amount: dep + final, test }
}

const monthKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit" }).format(d)

/** Deposits and final payments in this New Zealand calendar month, in cents. */
export function paidThisMonth(jobs: RenderJob[]) {
  const now = monthKey(new Date())
  let live = 0
  let test = 0
  for (const j of jobs) {
    const d = j.deposit
    if (d?.paidAt && monthKey(new Date(d.paidAt)) === now) {
      if (d.livemode === false) test += d.amount
      else live += d.amount
    }
    if (j.paidAt && monthKey(new Date(j.paidAt)) === now) {
      const amount = j.paidVia === "stripe" ? (j.payment?.amount ?? 0) : Math.max((totalOf(j) ?? 0) - depositPaid(j), 0)
      if (j.payment?.livemode === false) test += amount
      else live += amount
    }
  }
  return { live, test }
}

/** Still to come from jobs that aren't paid yet, in cents. */
export const stillToCollect = (jobs: RenderJob[]) =>
  jobs.filter((j) => !isPaid(j)).reduce((sum, j) => sum + Math.max((totalOf(j) ?? 0) - depositPaid(j), 0), 0)

/** The words under the price in the table. */
function moneyState(j: RenderJob): { label: string; tone: BadgeTone } | null {
  if (j.paidAt) return { label: received(j).test ? "Paid (test)" : "Paid", tone: "done" }
  if (j.deposit?.paidAt) return { label: j.deposit.livemode === false ? "Deposit in (test)" : "Deposit in", tone: "done" }
  if (j.deposit) return { label: "Deposit asked", tone: "wait" }
  return null
}

export type JobView = "needs" | "waiting" | "done" | "all"

/** Only what the table and search need. The client's secret link key never goes in here. */
export type JobRow = {
  id: string
  title: string
  person: string
  email: string
  pack: string
  status: { label: string; tone: BadgeTone }
  next: { text: string; tone: Tone }
  view: Exclude<JobView, "all">
  total: number
  totalLabel: string
  money: { label: string; tone: BadgeTone } | null
  updatedAt: string
  updated: string
  updatedFull: string
  files: number
  /** Index of the draft to show as the thumbnail, or -1. */
  thumb: number
}

export function jobRow(j: RenderJob): JobRow {
  const next = nextStep(j)
  const total = totalOf(j)
  return {
    id: j.id,
    title: j.client.business || j.client.name,
    person: j.client.business ? j.client.name : "",
    email: j.client.email,
    pack: packName(j.pack),
    status: JOB_STATUS[j.status] ?? { label: j.status, tone: "plain" },
    next: { text: next.text, tone: next.tone },
    view: needsYou(next.tone) ? "needs" : next.tone === "done" ? "done" : "waiting",
    total: total ?? 0,
    totalLabel: total ? formatNzd(total) : "No price",
    money: moneyState(j),
    updatedAt: j.updatedAt,
    updated: ago(j.updatedAt),
    updatedFull: when(j.updatedAt),
    files: j.files.length,
    thumb: j.previews.length ? j.drafts.findIndex((d) => d.pathname === j.previews[0].pathname) : j.drafts.length ? 0 : -1,
  }
}

/** Newest first: what has happened on the job. */
export function jobActivity(job: RenderJob) {
  const events: { at: string; text: string }[] = [
    { at: job.createdAt, text: `Plans received (${job.files.length} file${job.files.length === 1 ? "" : "s"})` },
  ]
  const add = (at: string | undefined, text: string) => {
    if (at) events.push({ at, text })
  }
  if (job.deposit) {
    add(job.deposit.requestedAt, `Deposit of ${formatNzd(job.deposit.amount)} asked for`)
    add(job.deposit.paidAt, `Deposit paid${job.deposit.livemode === false ? " (test)" : ""}`)
  }
  for (const c of job.comments ?? []) add(c.at, c.from === "client" ? `${firstName(job.client.name)} commented` : "You replied")
  add(job.approvedAt, "Client approved the previews")
  add(job.paidAt, job.paidVia === "stripe" ? `Paid by card${job.payment?.livemode === false ? " (test)" : ""}` : "Marked paid by you")
  add(job.drive?.deliveredAt, "Files copied to Google Drive")
  return events.sort((a, b) => +new Date(b.at) - +new Date(a.at)).map((e) => ({ ...e, label: when(e.at) }))
}

/** The stages across the top of a job. Packs without a deposit skip that stage. */
export function jobStages(job: RenderJob) {
  const paid = isPaid(job)
  const deposit = job.deposit || DEPOSIT_PACKS.includes(job.pack)
  const stages = [
    { label: "Brief in", done: true },
    ...(deposit ? [{ label: "Deposit", done: Boolean(job.deposit?.paidAt) || paid }] : []),
    { label: "Previews sent", done: (job.previews.length > 0 && job.status !== "in-review") || paid },
    { label: "Approved", done: Boolean(job.approvedAt) || paid },
    { label: "Paid", done: paid },
    { label: "Delivered", done: job.status === "delivered" },
  ]
  const current = stages.findIndex((s) => !s.done)
  return stages.map((s, i) => ({ ...s, current: i === current }))
}

export const jobBalance = (job: RenderJob) => balanceDue(job) ?? Math.max((totalOf(job) ?? 0) - depositPaid(job), 0)
