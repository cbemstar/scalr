/** What the admin shows about a Google Ads client: the next step and the trimmed table row. */
import type { BadgeTone, NextStep } from "@/lib/v4/admin-jobs"
import { CLIENT_STAGES, monthName, nzd, nzToday, type AdsClient, type ClientStage } from "@/lib/v4/clients"

export type ClientTab = "changes" | "report" | "numbers" | "checkup" | "welcome" | "details"
export const CLIENT_TABS: ClientTab[] = ["changes", "report", "numbers", "checkup", "welcome", "details"]

/** Last month in New Zealand, YYYY-MM. */
export function lastMonth() {
  const [y, m] = nzToday().split("-").map(Number)
  return new Date(Date.UTC(y, m - 2, 15)).toISOString().slice(0, 7)
}

export function clientNextStep(c: AdsClient): NextStep<ClientTab> {
  if (!c.client.email) return { text: "Add the client's email address", tone: "act", tab: "details", go: "Open details" }
  if (!c.welcomeSentAt)
    return { text: "Check the details, then send the welcome email", tone: "act", tab: "welcome", go: "Go to the welcome email" }
  if (!c.audit?.publishedAt) return { text: "Write and publish the account check-up", tone: "act", tab: "checkup", go: "Open the check-up" }
  const month = lastMonth()
  if (c.startDate.slice(0, 7) <= month && !c.months.some((m) => m.month === month))
    return { text: `Add the numbers for ${monthName(month)}`, tone: "act", tab: "numbers", go: "Add the numbers" }
  const pending = c.updates.filter((u) => !u.emailedAt).length
  if (pending) {
    const changes = `${pending} change${pending === 1 ? "" : "s"}`
    return c.weeklyEmails
      ? { text: `${changes} will go out in Monday's email`, tone: "wait", tab: "changes", go: "See the changes" }
      : { text: `${changes} not emailed. Monday emails are off`, tone: "wait", tab: "changes", go: "See the changes" }
  }
  return { text: "Up to date. Log each change as you make it", tone: "done", tab: "changes", go: "Log a change" }
}

const STAGE_TONE: Record<ClientStage, BadgeTone> = { welcome: "new", audit: "work", setup: "work", optimise: "done" }

export type ClientRow = {
  id: string
  title: string
  person: string
  email: string
  stage: { label: string; tone: BadgeTone; order: number }
  fee: number
  feeLabel: string
  next: { text: string; tone: NextStep["tone"] }
}

export function clientRow(c: AdsClient): ClientRow {
  const next = clientNextStep(c)
  const order = CLIENT_STAGES.findIndex((s) => s.id === c.stage)
  return {
    id: c.id,
    title: c.client.business || c.client.name,
    person: c.client.business ? c.client.name : "",
    email: c.client.email,
    stage: { label: CLIENT_STAGES[order]?.label ?? c.stage, tone: STAGE_TONE[c.stage] ?? "plain", order },
    fee: c.fee,
    feeLabel: nzd(c.fee),
    next: { text: next.text, tone: next.tone },
  }
}
