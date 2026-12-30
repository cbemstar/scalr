/**
 * The form handlers behind the Google Ads clients admin (the pages are in src/app/admin/clients).
 *
 *   GET  /api/clients/admin[?client=<id>]   old bookmarks: opens the matching page under /admin
 *   GET  /api/clients/admin?client=<id>&email=welcome|audit|updates|report   preview an email
 *   POST /api/clients/admin                 action=create or import
 *   POST /api/clients/admin?client=<id>, actions:
 *     details        — name, email, business, fee, goal, stage, what's included, welcome note
 *     welcome        — email the client their welcome and dashboard link
 *     audit          — save the check-up; publish=1 shows it on the dashboard, publish=email also emails it
 *     finding-status — where each problem from the check-up is up to
 *     update         — log a change (email=1 emails it straight away, else it goes out Monday)
 *     delete-update  — remove a logged change
 *     send-updates   — email the changes not yet sent, now
 *     month          — save a month's numbers (email=1 emails the monthly report)
 *     delete-month   — remove a month
 *     report         — save the written report (JSON); publish=1 shows it on the dashboard
 *     delete-report  — take the report off the dashboard and remove it
 *
 * Nothing reaches a client except from a button on the admin pages.
 */
import { NextResponse } from "next/server"
import { z } from "zod"

import { auditEmail, reportEmail, sendClientEmail, sendPendingUpdates, updatesEmail, welcomeEmail } from "@/lib/v4/client-email"
import { reportSchema } from "@/lib/v4/client-report"
import {
  CLIENT_STAGES,
  DEFAULT_SCOPE,
  DEFAULT_WELCOME_NOTE,
  isCategory,
  isClientId,
  lines,
  loadClient,
  monthName,
  newClientId,
  newClientKey,
  newUpdateId,
  nzToday,
  saveClient,
  sortedMonths,
  sortedUpdates,
  UPDATE_CATEGORIES,
  isFindingStatus,
  type AdsClient,
  type AuditFinding,
  type ClientStage,
  type UpdateCategory,
} from "@/lib/v4/clients"
import { isAdmin, logout, openAdmin, sendSignInLink } from "@/lib/v4/admin-auth"
import { adminDeny, adminReply, type ReplyTone } from "@/lib/v4/admin-reply"
import { blobConfigured, esc } from "@/lib/v4/renders"

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
/** A client prepared outside the admin (e.g. from an audit), pasted in as JSON. */
const clientImportSchema = z.object({
  business: z.string().trim().min(1).max(160),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(200).default(""),
  website: z.string().trim().max(200).default(""),
  feeDollars: z.number().min(0).max(100000),
  startDate: day,
  goal: z.string().max(300).default(""),
  headline: z.string().max(400).default(""),
  leadWord: z.string().trim().toLowerCase().regex(/^[a-z -]{1,20}$/).default("lead"),
  stage: z.enum(["welcome", "audit", "setup", "optimise"]).default("welcome"),
  scope: z.array(z.string().max(400)).max(20).default([]),
  welcomeNote: z.string().max(600).default(""),
  audit: z
    .object({
      summary: z.string().max(1500),
      wins: z.array(z.string().max(400)).max(12).default([]),
      findings: z
        .array(
          z.object({
            title: z.string().min(1).max(160),
            meaning: z.string().max(400).default(""),
            action: z.string().max(400).default(""),
            status: z.enum(["next", "doing", "fixed", "yours"]).default("next"),
          })
        )
        .max(20)
        .default([]),
      published: z.boolean().default(false),
    })
    .optional(),
  updates: z
    .array(
      z.object({
        date: day,
        category: z.enum(Object.keys(UPDATE_CATEGORIES) as [UpdateCategory, ...UpdateCategory[]]),
        title: z.string().min(1).max(160),
        detail: z.string().max(600).default(""),
      })
    )
    .max(200)
    .default([]),
  months: z
    .array(
      z.object({
        month: z.string().regex(/^\d{4}-\d{2}$/),
        spendDollars: z.number().min(0).max(10_000_000),
        clicks: z.number().int().min(0),
        leads: z.number().int().min(0),
        note: z.string().max(600).default(""),
      })
    )
    .max(120)
    .default([]),
})

const ADMIN = "/admin/clients"

/** An email exactly as the client would get it, with a line on top saying it's only a preview. */
function previewPage(body: string) {
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  })
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  if (url.searchParams.has("logout")) return logout(request, "/admin/sign-in")
  const id = url.searchParams.get("client") || ""
  const email = url.searchParams.get("email")
  if (!email) return openAdmin(request, isClientId(id) ? `${ADMIN}/${id}` : ADMIN)

  if (!isAdmin(request)) return adminDeny(request, true)
  const c = await loadClient(id)
  if (!c) return adminDeny(request, false)
  const latest = sortedMonths(c)[0]
  const pending = c.updates.filter((u) => !u.emailedAt)
  const built =
    email === "welcome"
      ? welcomeEmail(c)
      : email === "audit" && c.audit
        ? auditEmail(c)
        : email === "updates"
          ? updatesEmail(c, pending.length ? pending : sortedUpdates(c).slice(0, 3))
          : email === "report" && latest
            ? reportEmail(c, latest)
            : null
  if (!built) return adminDeny(request, false)
  return previewPage(
    // Links open in a new tab here, not inside the preview. The email that's sent doesn't have this.
    built.html.replace(/<head([^>]*)>/, '<head$1><base target="_blank">').replace(
      /<body([^>]*)>/,
      `<body$1><p style="margin:0;padding:12px 16px;background:#fdebb4;color:#111212;font:500 14px/1.4 sans-serif">Preview only, not sent. Subject: ${esc(built.subject)}</p>`
    )
  )
}

/** "1,200" or "$1200.50" as cents; undefined unless sensible. */
function cents(v: FormDataEntryValue | null, max = 1_000_000) {
  const dollars = Number(String(v ?? "").replace(/[$,\s]/g, ""))
  return Number.isFinite(dollars) && dollars >= 0 && dollars <= max ? Math.round(dollars * 100) : undefined
}
const str = (form: FormData, k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max)
const int = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(/[,\s]/g, ""))
  return Number.isInteger(n) && n >= 0 && n < 10_000_000 ? n : undefined
}
/** The check-up's problems, one set of fields each, in the order they're shown on the page. */
function readFindings(form: FormData) {
  const all = (k: string) => form.getAll(k).map((v) => String(v).replace(/\s+/g, " ").trim())
  const [id, meaning, action, status] = ["finding-id", "finding-meaning", "finding-action", "finding-state"].map(all)
  return all("finding-title").map((title, i) => ({
    id: id[i] ?? "",
    title,
    meaning: meaning[i] ?? "",
    action: action[i] ?? "",
    status: status[i] ?? "",
  }))
}

/** Back to the client's page (or the list) with a message. A client that was just made opens. */
const back = (request: Request, id: string | null, done: string, tone: ReplyTone = "good", open = false) =>
  adminReply(request, id ? `${ADMIN}/${id}` : ADMIN, done, tone, open)

export async function POST(request: Request) {
  const form = await request.formData()
  if (!isAdmin(request)) return form.get("action") === "send-link" ? sendSignInLink(request, String(form.get("to") || "")) : adminDeny(request, true)
  const action = String(form.get("action") || "")

  if (action === "import") {
    if (!blobConfigured()) return back(request, null, "Storage isn't set up on this deployment.", "bad")
    let raw: unknown
    try {
      raw = JSON.parse(String(form.get("json") || ""))
    } catch {
      return back(request, null, "That isn't valid JSON, so nothing was imported.", "bad")
    }
    const parsed = clientImportSchema.safeParse(raw)
    if (!parsed.success) return back(request, null, `Nothing was imported: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}`, "bad")
    const d = parsed.data
    const now = new Date().toISOString()
    const c: AdsClient = {
      id: newClientId(),
      key: newClientKey(),
      createdAt: now,
      updatedAt: now,
      client: { name: d.name, email: d.email, business: d.business, website: d.website },
      fee: Math.round(d.feeDollars * 100),
      startDate: d.startDate,
      goal: d.goal,
      headline: d.headline,
      leadWord: d.leadWord,
      stage: d.stage,
      scope: d.scope.length ? d.scope : DEFAULT_SCOPE,
      welcomeNote: d.welcomeNote || DEFAULT_WELCOME_NOTE,
      audit: d.audit
        ? {
            summary: d.audit.summary,
            wins: d.audit.wins,
            findings: d.audit.findings.map((f) => ({ id: newUpdateId(), ...f })),
            publishedAt: d.audit.published ? now : undefined,
          }
        : undefined,
      updates: d.updates.map((u) => ({ id: newUpdateId(), at: now, ...u })),
      months: d.months.map((m) => ({ month: m.month, spend: Math.round(m.spendDollars * 100), clicks: m.clicks, leads: m.leads, note: m.note })),
      weeklyEmails: true,
    }
    await saveClient(c)
    return back(request, c.id, "Client imported. Nothing has been sent. Check their dashboard, then send the welcome email when you're ready.", "good", true)
  }

  if (action === "create") {
    if (!blobConfigured()) return back(request, null, "Storage isn't set up on this deployment.", "bad")
    const now = new Date().toISOString()
    const c: AdsClient = {
      id: newClientId(),
      key: newClientKey(),
      createdAt: now,
      updatedAt: now,
      client: { name: str(form, "name", 120), email: str(form, "email", 200), business: str(form, "business", 160), website: "" },
      fee: cents(form.get("fee"), 100000) ?? 120000,
      startDate: nzToday(),
      goal: str(form, "goal", 300),
      headline: "",
      leadWord: str(form, "leadWord", 20).toLowerCase().replace(/[^a-z -]/g, "") || "lead",
      stage: "welcome",
      scope: DEFAULT_SCOPE,
      welcomeNote: DEFAULT_WELCOME_NOTE,
      updates: [],
      months: [],
      weeklyEmails: true,
    }
    if (!c.client.name || !c.client.business) return back(request, null, "Add the business and contact name.", "bad")
    await saveClient(c)
    return back(request, c.id, "Client added. Nothing has been sent.", "good", true)
  }

  const c = await loadClient(new URL(request.url).searchParams.get("client") || "")
  if (!c) return adminDeny(request, false)

  switch (action) {
    case "details": {
      c.client = {
        business: str(form, "business", 160) || c.client.business,
        name: str(form, "name", 120) || c.client.name,
        email: str(form, "email", 200),
        website: str(form, "website", 200),
      }
      c.fee = cents(form.get("fee"), 100000) ?? c.fee
      const start = str(form, "startDate", 10)
      if (/^\d{4}-\d{2}-\d{2}$/.test(start)) c.startDate = start
      const stage = str(form, "stage", 20) as ClientStage
      if (CLIENT_STAGES.some((s) => s.id === stage)) c.stage = stage
      c.goal = str(form, "goal", 300)
      c.headline = str(form, "headline", 400)
      c.leadWord = str(form, "leadWord", 20).toLowerCase().replace(/[^a-z -]/g, "") || "lead"
      const scope = lines(form.get("scope"), 20)
      if (scope.length) c.scope = scope
      c.welcomeNote = str(form, "welcomeNote", 600)
      c.weeklyEmails = form.get("weeklyEmails") === "1"
      await saveClient(c)
      return back(request, c.id, "Details saved.")
    }
    case "welcome": {
      if (!c.client.email) return back(request, c.id, "Add the client's email first.", "bad")
      const ok = await sendClientEmail(c, welcomeEmail(c))
      if (!ok) return back(request, c.id, "The welcome email didn't send. Check RESEND_API_KEY on this deployment.", "bad")
      c.welcomeSentAt = new Date().toISOString()
      await saveClient(c)
      return back(request, c.id, `Welcome email sent to ${c.client.email}.`)
    }
    case "audit": {
      const publish = String(form.get("publish") || "0")
      const previous = new Map((c.audit?.findings ?? []).map((f) => [f.title.toLowerCase(), f]))
      const kept = new Map((c.audit?.findings ?? []).map((f) => [f.id, f]))
      // A form without the problem fields (an admin tab from before they existed) leaves them alone.
      const fromForm = form.has("has-findings") ? readFindings(form) : (c.audit?.findings ?? [])
      const findings: AuditFinding[] = fromForm
        .map((f) => {
          // The id keeps a problem the same one when its wording changes.
          const before = kept.get(f.id) ?? previous.get(f.title.toLowerCase())
          return {
            id: before?.id ?? newUpdateId(),
            title: f.title.slice(0, 160),
            meaning: f.meaning.slice(0, 400),
            action: f.action.slice(0, 400),
            status: isFindingStatus(f.status) ? f.status : (before?.status ?? "next"),
          }
        })
        .filter((f) => f.title)
        .slice(0, 20)
      c.audit = {
        ...c.audit,
        summary: str(form, "summary", 1500),
        wins: lines(form.get("wins"), 12),
        findings,
      }
      let done = c.audit.publishedAt ? "Check-up saved. The dashboard shows it now." : "Check-up saved as a draft."
      let tone: ReplyTone = "good"
      if (publish !== "0") {
        if (!c.audit.summary) return back(request, c.id, "Add a summary before publishing.", "bad")
        c.audit.publishedAt = new Date().toISOString()
        if (c.stage === "welcome" || c.stage === "audit") c.stage = "setup"
        done = "Check-up published on the dashboard."
        if (publish === "email") {
          const ok = c.client.email ? await sendClientEmail(c, auditEmail(c)) : false
          if (ok) c.audit.emailedAt = new Date().toISOString()
          done = ok ? `Check-up published and emailed to ${c.client.email}.` : "Check-up published, but the email didn't send."
          if (!ok) tone = "warn"
        }
      }
      await saveClient(c)
      return back(request, c.id, done, tone)
    }
    case "finding-status": {
      for (const f of c.audit?.findings ?? []) {
        const v = String(form.get(`status-${f.id}`) || "")
        if (isFindingStatus(v)) f.status = v
      }
      await saveClient(c)
      return back(request, c.id, "Statuses saved. The dashboard shows them now.")
    }
    case "update": {
      const title = str(form, "title", 160)
      const category = str(form, "category", 20)
      const date = str(form, "date", 10)
      if (!title) return back(request, c.id, "Add what changed.", "bad")
      c.updates.push({
        id: newUpdateId(),
        date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : nzToday(),
        at: new Date().toISOString(),
        category: isCategory(category) ? category : "other",
        title,
        detail: str(form, "detail", 600),
      })
      let done = "Change logged. It's on the dashboard now."
      let tone: ReplyTone = "good"
      if (form.get("email") === "1") {
        const sent = await sendPendingUpdates(c)
        done = sent ? `Change logged and emailed (${sent} change${sent === 1 ? "" : "s"}).` : "Change logged, but the email didn't send."
        if (!sent) tone = "warn"
      }
      await saveClient(c)
      return back(request, c.id, done, tone)
    }
    case "delete-update": {
      const id = str(form, "id", 40)
      c.updates = c.updates.filter((u) => u.id !== id)
      await saveClient(c)
      return back(request, c.id, "Change removed.")
    }
    case "send-updates": {
      const sent = await sendPendingUpdates(c)
      await saveClient(c)
      return back(request, c.id, sent ? `Emailed ${sent} change${sent === 1 ? "" : "s"} to ${c.client.email}.` : "Nothing was sent. Check the client has an email address, then try again.", sent ? "good" : "bad")
    }
    case "month": {
      const month = str(form, "month", 7)
      const spend = cents(form.get("spend"))
      const clicks = int(form.get("clicks"))
      const leads = int(form.get("leads"))
      if (!/^\d{4}-\d{2}$/.test(month) || spend === undefined || clicks === undefined || leads === undefined)
        return back(request, c.id, "Check the month, spend, clicks and leads.", "bad")
      const stats = { month, spend, clicks, leads, note: str(form, "note", 600) }
      c.months = [...c.months.filter((m) => m.month !== month), stats]
      let done = `${monthName(month)} saved.`
      let tone: ReplyTone = "good"
      if (form.get("email") === "1") {
        const ok = c.client.email ? await sendClientEmail(c, reportEmail(c, stats)) : false
        if (ok) Object.assign(stats, { emailedAt: new Date().toISOString() })
        done = ok ? `${monthName(month)} saved and the report emailed.` : `${monthName(month)} saved, but the email didn't send.`
        if (!ok) tone = "warn"
      }
      await saveClient(c)
      return back(request, c.id, done, tone)
    }
    case "delete-month": {
      const month = str(form, "month", 7)
      c.months = c.months.filter((m) => m.month !== month)
      await saveClient(c)
      return back(request, c.id, "Month removed.")
    }
    case "report": {
      let raw: unknown
      try {
        raw = JSON.parse(String(form.get("json") || ""))
      } catch {
        return back(request, c.id, "That isn't valid JSON, so the report wasn't saved.", "bad")
      }
      const parsed = reportSchema.safeParse(raw)
      if (!parsed.success) {
        const issue = parsed.error.issues[0]
        return back(request, c.id, `The report wasn't saved: ${issue?.path.join(".")} ${issue?.message}`, "bad")
      }
      const now = new Date().toISOString()
      const publish = form.get("publish") === "1"
      c.report = { ...parsed.data, savedAt: now, publishedAt: publish ? now : undefined }
      await saveClient(c)
      return back(request, c.id, publish ? "Report saved. It's at the top of their dashboard now." : "Report saved as a draft. Only you can see it on their dashboard.")
    }
    case "delete-report": {
      c.report = undefined
      await saveClient(c)
      return back(request, c.id, "Report removed.")
    }
  }
  return back(request, c.id, "Nothing changed.", "bad")
}

export const dynamic = "force-dynamic"
