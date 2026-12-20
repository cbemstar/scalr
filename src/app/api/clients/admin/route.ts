/**
 * Karan's admin for Google Ads clients (plain HTML, like the renders admin).
 *
 *   GET  /api/clients/admin                     when not signed in, offers to email Karan a sign-in
 *        link (shared with the renders admin; see lib/v4/admin-auth.ts)
 *   GET  /api/clients/admin                     all clients, and a form to add one
 *   GET  /api/clients/admin?client=<id>         one client
 *   GET  /api/clients/admin?client=<id>&email=welcome|audit|updates|report   preview an email
 *   POST /api/clients/admin                     action=create
 *   POST /api/clients/admin?client=<id>, actions:
 *     details        — name, email, business, fee, goal, stage, what's included, welcome note
 *     welcome        — email the client their welcome and dashboard link
 *     audit          — save the audit; with publish=1 it shows on the dashboard (email=1 emails it)
 *     update         — log a change (email=1 emails it straight away, else it goes out Monday)
 *     delete-update  — remove a logged change
 *     send-updates   — email the changes not yet sent, now
 *     month          — save a month's numbers (email=1 emails the monthly report)
 *     delete-month   — remove a month
 *
 * Nothing reaches a client except from a button on these pages.
 */
import { NextResponse } from "next/server"
import { z } from "zod"

import { auditEmail, reportEmail, sendClientEmail, sendPendingUpdates, updatesEmail, welcomeEmail } from "@/lib/v4/client-email"
import {
  CLIENT_STAGES,
  clientDashboardHref,
  costPerLead,
  dayLabel,
  DEFAULT_WELCOME_NOTE,
  isCategory,
  lines,
  listClients,
  loadClient,
  monthName,
  newClientId,
  newClientKey,
  newUpdateId,
  nzd,
  nzToday,
  saveClient,
  sortedMonths,
  sortedUpdates,
  UPDATE_CATEGORIES,
  FINDING_STATUS,
  isFindingStatus,
  leadWordOf,
  isServiceId,
  SERVICE_PRESETS,
  serviceOf,
  type AdsClient,
  type ServiceId,
  type AuditFinding,
  type ClientAudit,
  type ClientStage,
  type UpdateCategory,
} from "@/lib/v4/clients"
import { isAdmin, loginPage, logout, sendSignInLink } from "@/lib/v4/admin-auth"
import { blobConfigured, esc, siteOrigin } from "@/lib/v4/renders"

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
  service: z.enum(["google-ads", "website", "ai", "email"]).default("google-ads"),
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

const deny = () => NextResponse.json({ error: "Not found" }, { status: 404 })
const TITLE = "Client dashboards"

const ADMIN = "/api/clients/admin"

function html(body: string) {
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  })
}

const STYLE = `<style>
:root{--ink:#111212;--bg:#f5f5f5;--surface:#fff;--line:#d9d9d9;--muted:#636363;--navy:#4a5f86;--note:#fdebb4;--sans:"Plus Jakarta Sans",-apple-system,"Segoe UI",sans-serif;--mono:"DM Mono",ui-monospace,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.55 var(--sans);-webkit-font-smoothing:antialiased}
a{color:var(--ink)}.wrap{max-width:1120px;margin:0 auto;padding:20px 20px 64px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:28px}
.brand{font:600 28px/1 var(--sans);letter-spacing:-.02em;text-decoration:none}.brand small{font:500 12px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-left:10px;vertical-align:middle}
.label{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 10px}
h1{font:600 clamp(28px,4vw,44px)/1.1 var(--sans);letter-spacing:-.03em;margin:0 0 12px}h2{font:600 20px/1.25 var(--sans);letter-spacing:-.01em;margin:0 0 6px}
.card{background:var(--surface);border-radius:24px;padding:24px;margin:12px 0}
label{display:block;margin:14px 0 6px;font-weight:600}label.check{display:flex;gap:10px;align-items:center;font-weight:500}
input[type=text],input[type=email],input[type=date],input[type=month],input[type=number],textarea,select{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit;background:#fff;color:var(--ink)}
textarea{min-height:110px}input:focus,textarea:focus,select:focus{outline:2px solid var(--navy);outline-offset:1px}
.row{display:grid;gap:12px}@media(min-width:700px){.row{grid-template-columns:1fr 1fr}.row.three{grid-template-columns:1fr 1fr 1fr}}
button,.btn{display:inline-flex;align-items:center;gap:10px;min-height:44px;background:var(--ink);color:#fff;border:0;border-radius:12px;padding:0 18px;font:500 13px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;margin-top:16px;text-decoration:none}
button:hover,.btn:hover{opacity:.85}button.ghost,.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}.top .btn{margin:0}
button.small{min-height:32px;padding:0 10px;font-size:11px;margin:0}
.muted{color:var(--muted)}.small{font-size:13px}.flash{background:var(--note);border-radius:14px;padding:14px 16px;margin:12px 0;font-weight:500}
.pill{display:inline-flex;align-items:center;border-radius:999px;padding:4px 10px;font:500 11px/1.2 var(--mono);letter-spacing:.06em;text-transform:uppercase;background:var(--bg)}
.pill.done{background:#d6f5dd}.pill.wait{background:var(--note)}
.next{border-radius:18px;padding:16px 20px;margin:16px 0;font-weight:600;background:#e8edf6;color:var(--navy)}
.next small{display:block;font:500 11px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;opacity:.75;margin-bottom:2px}
table{width:100%;border-collapse:collapse}th{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);text-align:left;padding:0 12px 10px 0}
td{padding:12px 12px 12px 0;border-top:1px solid var(--line);vertical-align:top}.money{font-variant-numeric:tabular-nums}
.link{word-break:break-all;background:var(--bg);border-radius:12px;padding:10px 14px;font:500 13px/1.5 var(--mono)}
.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.actions .btn,.actions button{margin-top:0}
form.inline{display:inline}
</style>`

function shell(title: string, body: string, back = false) {
  return `<!doctype html><html lang="en"><head><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${STYLE}</head><body><div class="wrap">
<header class="top"><a class="brand" href="${ADMIN}">Scalr<small>Client dashboards</small></a><span class="actions">${back ? `<a class="btn ghost" href="${ADMIN}">All clients</a>` : ""}<a class="btn ghost" href="${ADMIN}?logout=1">Sign out</a></span></header>
${body}</div></body></html>`
}

const flash = (msg: string | null) => (msg ? `<p class="flash" role="status">${esc(msg)}</p>` : "")
const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : ""

function nextStep(c: AdsClient) {
  if (!c.client.email) return "Add the client's email address"
  if (!c.welcomeSentAt) return "Check the details, then send the welcome email"
  if (!c.audit?.publishedAt) return "Write and publish the account check-up"
  const pending = c.updates.filter((u) => !u.emailedAt).length
  const lastMonth = (() => {
    const [y, m] = nzToday().split("-").map(Number)
    const d = new Date(Date.UTC(y, m - 2, 15))
    return d.toISOString().slice(0, 7)
  })()
  if (c.startDate.slice(0, 7) <= lastMonth && !c.months.some((m) => m.month === lastMonth))
    return `Add the numbers for ${monthName(lastMonth)}`
  if (pending) return `${pending} change${pending === 1 ? "" : "s"} will go out in Monday's email`
  return "Log each change as you make it"
}

function listPage(clients: AdsClient[], msg: string | null) {
  const rows = clients
    .map(
      (c) =>
        `<tr><td><a href="${ADMIN}?client=${c.id}"><b>${esc(c.client.business || c.client.name)}</b></a><br><span class="muted small">${esc(c.client.name)}</span></td><td>${esc(
          CLIENT_STAGES.find((s) => s.id === c.stage)?.label ?? c.stage
        )}</td><td class="money">${nzd(c.fee)}/m</td><td>${esc(nextStep(c))}</td></tr>`
    )
    .join("")
  return shell(
    "Client dashboards",
    `<p class="label">[ Google Ads clients ]</p><h1>Client dashboards</h1>${flash(msg)}
${!blobConfigured() ? `<p class="flash">Storage isn't set up on this deployment (BLOB_READ_WRITE_TOKEN), so clients can't be saved here.</p>` : ""}
<div class="card">${clients.length ? `<table><tr><th>Client</th><th>Stage</th><th>Fee</th><th>Next step</th></tr>${rows}</table>` : `<p class="muted">No clients yet.</p>`}
${process.env.VERCEL_ENV === "production" ? "" : `<p class="small muted">See what clients see on the <a href="/clients/sample">sample dashboard</a> (previews only).</p>`}</div>
<div class="card"><h2>Add a client</h2><p class="muted small">Nothing is sent when you add a client. The welcome email goes only when you press Send on their page.</p>
<form method="post" action="${ADMIN}"><input type="hidden" name="action" value="create">
<div class="row"><div><label for="business">Business</label><input id="business" name="business" type="text" required></div>
<div><label for="name">Contact name</label><input id="name" name="name" type="text" required></div></div>
<div class="row"><div><label for="email">Email</label><input id="email" name="email" type="email"></div>
<div><label for="fee">Monthly fee (NZD)</label><input id="fee" name="fee" type="text" value="1200"></div></div>
<label for="service">Service</label><select id="service" name="service">${(Object.keys(SERVICE_PRESETS) as ServiceId[]).map((id) => opt(id, SERVICE_PRESETS[id].label, "google-ads")).join("")}</select>
<p class="muted small">Sets the welcome email's wording and the standard list of what's included. You can edit the list on their page.</p>
<div class="row"><div><label for="goal">Their goal, in their words</label><input id="goal" name="goal" type="text" placeholder="More bookings for…"></div>
<div><label for="leadWord">What counts as a result (booking, enquiry, lead)</label><input id="leadWord" name="leadWord" type="text" value="lead"></div></div>
<button type="submit">Add client</button></form></div>
<div class="card"><h2>Import a client</h2><p class="muted small">Paste a client file prepared for you (JSON). It creates the client with their check-up, changes and monthly numbers already in. Nothing is sent.</p>
<form method="post" action="${ADMIN}"><input type="hidden" name="action" value="import">
<label for="json">Client file</label><textarea id="json" name="json" style="min-height:160px;font:500 13px/1.5 var(--mono)" required></textarea>
<button type="submit">Import client</button></form></div>`
  )
}

const opt = (v: string, label: string, sel: string) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(label)}</option>`

function clientPage(c: AdsClient, msg: string | null) {
  const q = `${ADMIN}?client=${c.id}`
  const link = `${siteOrigin()}${clientDashboardHref(c.id, c.key)}`
  const a: ClientAudit = c.audit ?? { summary: "", wins: [], findings: [] }
  const updates = sortedUpdates(c)
  const pending = updates.filter((u) => !u.emailedAt).length
  const months = sortedMonths(c)
  const preview = (kind: string, label: string) => `<a class="btn ghost" href="${q}&email=${kind}" target="_blank" rel="noopener">${label}</a>`

  const updateRows = updates
    .map(
      (u) => `<tr><td class="small">${esc(dayLabel(u.date))}</td><td><span class="pill">${esc(UPDATE_CATEGORIES[u.category])}</span></td>
<td><b>${esc(u.title)}</b>${u.detail ? `<br><span class="muted">${esc(u.detail)}</span>` : ""}</td>
<td class="small">${u.emailedAt ? `<span class="pill done">Emailed ${esc(when(u.emailedAt))}</span>` : `<span class="pill wait">Goes out Monday</span>`}</td>
<td><form class="inline" method="post" action="${q}" onsubmit="return confirm('Remove this change from the dashboard?')"><input type="hidden" name="action" value="delete-update"><input type="hidden" name="id" value="${esc(u.id)}"><button class="small ghost" type="submit">Remove</button></form></td></tr>`
    )
    .join("")

  const monthRows = months
    .map((m) => {
      const cpl = costPerLead(m)
      return `<tr><td>${esc(monthName(m.month))}</td><td class="money">${m.leads}</td><td class="money">${cpl ? nzd(cpl) : "–"}</td><td class="money">${nzd(m.spend)}</td><td class="money">${m.clicks.toLocaleString("en-NZ")}</td>
<td class="small">${m.emailedAt ? `Emailed ${esc(when(m.emailedAt))}` : ""}</td>
<td><form class="inline" method="post" action="${q}" onsubmit="return confirm('Remove this month?')"><input type="hidden" name="action" value="delete-month"><input type="hidden" name="month" value="${esc(m.month)}"><button class="small ghost" type="submit">Remove</button></form></td></tr>`
    })
    .join("")

  const lastMonth = (() => {
    const [y, mo] = nzToday().split("-").map(Number)
    return new Date(Date.UTC(y, mo - 2, 15)).toISOString().slice(0, 7)
  })()

  return shell(
    c.client.business,
    `<p class="label">[ Google Ads client ]</p><h1>${esc(c.client.business)}</h1>
<p class="muted">${esc(c.client.name)}${c.client.email ? ` · ${esc(c.client.email)}` : ""} · ${nzd(c.fee)} a month · started ${esc(dayLabel(c.startDate))}</p>
${flash(msg)}
<div class="next"><small>Next step</small>${esc(nextStep(c))}</div>

<div class="card"><h2>1. Dashboard link and welcome email</h2>
<p class="muted">This is the client's private link. Anyone with it can see their dashboard, so only send it to them.</p>
<p class="link">${esc(link)}</p>
<div class="actions"><a class="btn ghost" href="${esc(clientDashboardHref(c.id, c.key))}" target="_blank" rel="noopener">Open their dashboard</a>${preview("welcome", "Preview welcome email")}</div>
<form method="post" action="${q}" onsubmit="return confirm('Email the welcome and dashboard link to ${esc((c.client.email || "the client").replace(/['"\\]/g, ""))}?')"><input type="hidden" name="action" value="welcome">
${c.welcomeSentAt ? `<p class="small"><span class="pill done">Sent ${esc(when(c.welcomeSentAt))}</span></p>` : ""}
<button type="submit"${c.client.email ? "" : " disabled"}>${c.welcomeSentAt ? "Send the welcome email again" : "Send the welcome email"}</button></form></div>

<div class="card" id="audit"><h2>2. Account check-up (audit)</h2><p class="muted">Write it for someone who has never opened Google Ads: no jargon, one idea per line. Save it as a draft until it's ready; publishing puts it on the dashboard.</p>
<form method="post" action="${q}"><input type="hidden" name="action" value="audit">
<label for="summary">The big picture (two or three plain sentences)</label><textarea id="summary" name="summary">${esc(a.summary)}</textarea>
<label for="wins">Going well (one per line)</label><textarea id="wins" name="wins">${esc(a.wins.join("\n"))}</textarea>
<label for="findings">What I'm fixing (one per line: problem | why it matters | what I'm doing | next, doing, fixed or yours)</label>
<textarea id="findings" name="findings" style="min-height:200px" placeholder="Bookings aren't being counted | Google can't tell which clicks turn into bookings | Setting up booking tracking | doing">${esc(a.findings.map((f) => [f.title, f.meaning, f.action, f.status].join(" | ")).join("\n"))}</textarea>
<p class="small">${a.publishedAt ? `<span class="pill done">Published ${esc(when(a.publishedAt))}</span>` : `<span class="pill wait">Draft, not on the dashboard</span>`} ${a.emailedAt ? `<span class="pill done">Emailed ${esc(when(a.emailedAt))}</span>` : ""}</p>
<div class="actions"><button type="submit" name="publish" value="0" class="ghost">Save draft</button>
<button type="submit" name="publish" value="1" class="ghost">Save and publish</button>
<button type="submit" name="publish" value="email" onclick="return confirm('Publish the check-up and email the client?')">Publish and email the client</button>
${a.summary ? preview("audit", "Preview check-up email") : ""}</div></form>
${a.findings.length ? `<h2 style="margin-top:28px">Update where each fix is up to</h2><p class="muted small">The client sees these tags on their dashboard straight away.</p>
<form method="post" action="${q}"><input type="hidden" name="action" value="finding-status"><table>${a.findings
        .map(
          (f) => `<tr><td>${esc(f.title)}</td><td style="width:200px"><select name="status-${esc(f.id)}" aria-label="Status of ${esc(f.title)}">${Object.entries(FINDING_STATUS)
            .map(([k, v]) => opt(k, v, f.status))
            .join("")}</select></td></tr>`
        )
        .join("")}</table><button type="submit">Save statuses</button></form>` : ""}</div>

<div class="card" id="changes"><h2>3. Log a change</h2><p class="muted">Each change shows on the dashboard straight away. Changes not yet emailed go out in one email on Monday morning${c.weeklyEmails ? "" : " (Monday emails are off for this client)"}.</p>
<form method="post" action="${q}"><input type="hidden" name="action" value="update">
<div class="row three"><div><label for="date">Date</label><input id="date" name="date" type="date" value="${nzToday()}" required></div>
<div><label for="category">Type</label><select id="category" name="category">${Object.entries(UPDATE_CATEGORIES).map(([k, v]) => opt(k, v, "")).join("")}</select></div>
<div><label for="title">What changed</label><input id="title" name="title" type="text" required maxlength="160" placeholder="86 negative keywords added"></div></div>
<label for="detail">Why, or what it means for them (optional)</label><textarea id="detail" name="detail" style="min-height:70px" maxlength="600"></textarea>
<label class="check"><input type="checkbox" name="email" value="1"> Email it to the client now instead of Monday</label>
<button type="submit">Log change</button></form>
${updates.length ? `<table style="margin-top:20px"><tr><th>Date</th><th>Type</th><th>Change</th><th>Email</th><th></th></tr>${updateRows}</table>` : ""}
${pending ? `<form method="post" action="${q}" onsubmit="return confirm('Email the ${pending} change${pending === 1 ? "" : "s"} not yet sent to the client now?')"><input type="hidden" name="action" value="send-updates"><div class="actions"><button type="submit">Send the ${pending} change${pending === 1 ? "" : "s"} now</button>${preview("updates", "Preview update email")}</div></form>` : ""}
${c.lastDigestAt ? `<p class="small muted">Last update email ${esc(when(c.lastDigestAt))}</p>` : ""}</div>

<div class="card"><h2>4. Monthly numbers</h2><p class="muted">From Google Ads for the month. Saving the same month again replaces it.</p>
<form method="post" action="${q}"><input type="hidden" name="action" value="month">
<div class="row"><div><label for="month">Month</label><input id="month" name="month" type="month" value="${lastMonth}" required></div>
<div><label for="leads">Leads (conversions)</label><input id="leads" name="leads" type="number" min="0" step="1" required></div></div>
<div class="row"><div><label for="spend">Ad spend (NZD)</label><input id="spend" name="spend" type="text" required></div>
<div><label for="clicks">Clicks</label><input id="clicks" name="clicks" type="number" min="0" step="1" required></div></div>
<label for="note">Note for the client (optional)</label><textarea id="note" name="note" style="min-height:70px" maxlength="600"></textarea>
<label class="check"><input type="checkbox" name="email" value="1"> Email the monthly report to the client</label>
<button type="submit">Save month</button></form>
${months.length ? `<table style="margin-top:20px"><tr><th>Month</th><th>Leads</th><th>Per lead</th><th>Spend</th><th>Clicks</th><th></th><th></th></tr>${monthRows}</table>${preview("report", "Preview latest report email")}` : ""}</div>

<div class="card"><h2>5. Client details</h2>
<form method="post" action="${q}"><input type="hidden" name="action" value="details">
<div class="row"><div><label for="d-business">Business</label><input id="d-business" name="business" type="text" value="${esc(c.client.business)}" required></div>
<div><label for="d-name">Contact name</label><input id="d-name" name="name" type="text" value="${esc(c.client.name)}" required></div></div>
<div class="row"><div><label for="d-email">Email</label><input id="d-email" name="email" type="email" value="${esc(c.client.email)}"></div>
<div><label for="d-website">Website</label><input id="d-website" name="website" type="text" value="${esc(c.client.website)}"></div></div>
<div class="row three"><div><label for="d-fee">Monthly fee (NZD)</label><input id="d-fee" name="fee" type="text" value="${c.fee / 100}"></div>
<div><label for="d-start">Start date</label><input id="d-start" name="startDate" type="date" value="${esc(c.startDate)}"></div>
<div><label for="d-stage">Stage on the dashboard</label><select id="d-stage" name="stage">${CLIENT_STAGES.map((s) => opt(s.id, s.label, c.stage)).join("")}</select></div></div>
<label for="d-goal">Their goal</label><input id="d-goal" name="goal" type="text" value="${esc(c.goal)}">
<label for="d-headline">Top line on their dashboard: where things stand, in one plain sentence (update it as things change)</label><textarea id="d-headline" name="headline" style="min-height:70px" maxlength="400">${esc(c.headline || "")}</textarea>
<label for="d-word">What counts as a result for them (one word: booking, enquiry, lead, call)</label><input id="d-word" name="leadWord" type="text" value="${esc(leadWordOf(c))}" maxlength="20">
<label for="d-service">Service</label><select id="d-service" name="service">${(Object.keys(SERVICE_PRESETS) as ServiceId[]).map((id) => opt(id, SERVICE_PRESETS[id].label, serviceOf(c))).join("")}</select>
<label class="check"><input type="checkbox" name="resetScope" value="1"> Replace "what the fee covers" with this service's standard list</label>
<label for="d-scope">What the fee covers (one per line, shown in the welcome email and on the dashboard)</label><textarea id="d-scope" name="scope" style="min-height:180px">${esc(c.scope.join("\n"))}</textarea>
<label for="d-note">Welcome email note: what you need from them first</label><textarea id="d-note" name="welcomeNote" style="min-height:70px">${esc(c.welcomeNote)}</textarea>
<label class="check"><input type="checkbox" name="weeklyEmails" value="1"${c.weeklyEmails ? " checked" : ""}> Monday update emails</label>
<button type="submit">Save details</button></form></div>`,
    true
  )
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  if (url.searchParams.has("logout")) return logout(request, ADMIN)
  if (!isAdmin(request)) return loginPage(ADMIN, TITLE)

  const msg = url.searchParams.get("done")
  const id = url.searchParams.get("client")
  if (!id) return html(listPage(blobConfigured() ? await listClients() : [], msg))
  const c = await loadClient(id)
  if (!c) return deny()

  const email = url.searchParams.get("email")
  if (email) {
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
    if (!built) return deny()
    return html(built.html.replace(
      /<body([^>]*)>/,
      `<body$1><p style="margin:0;padding:12px 16px;background:#fdebb4;font:500 14px/1.4 sans-serif">Preview only, not sent. Subject: ${esc(built.subject)}</p>`
    ))
  }
  return html(clientPage(c, msg))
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
const back = (request: Request, id: string | null, done: string, hash = "") =>
  NextResponse.redirect(new URL(`${ADMIN}${id ? `?client=${id}&` : "?"}done=${encodeURIComponent(done)}${hash}`, request.url), { status: 303 })

export async function POST(request: Request) {
  const form = await request.formData()
  if (!isAdmin(request)) return form.get("action") === "send-link" ? sendSignInLink(request, TITLE) : deny()
  const action = String(form.get("action") || "")

  if (action === "import") {
    if (!blobConfigured()) return back(request, null, "Storage isn't set up on this deployment.")
    let raw: unknown
    try {
      raw = JSON.parse(String(form.get("json") || ""))
    } catch {
      return back(request, null, "That isn't valid JSON, so nothing was imported.")
    }
    const parsed = clientImportSchema.safeParse(raw)
    if (!parsed.success) return back(request, null, `Nothing was imported: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}`)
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
      service: d.service,
      scope: d.scope.length ? d.scope : SERVICE_PRESETS[d.service].scope,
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
    return back(request, c.id, "Client imported. Nothing has been sent. Check their dashboard, then send the welcome email when you're ready.")
  }

  if (action === "create") {
    if (!blobConfigured()) return back(request, null, "Storage isn't set up on this deployment.")
    const now = new Date().toISOString()
    const picked = str(form, "service", 20)
    const service: ServiceId = isServiceId(picked) ? picked : "google-ads"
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
      service,
      scope: SERVICE_PRESETS[service].scope,
      welcomeNote: service === "google-ads" ? DEFAULT_WELCOME_NOTE : "If you haven't already, please share access to the accounts I'll need so I can get started.",
      updates: [],
      months: [],
      weeklyEmails: true,
    }
    if (!c.client.name || !c.client.business) return back(request, null, "Add the business and contact name.")
    await saveClient(c)
    return back(request, c.id, "Client added. Nothing has been sent.")
  }

  const c = await loadClient(new URL(request.url).searchParams.get("client") || "")
  if (!c) return deny()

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
      const service = str(form, "service", 20)
      if (isServiceId(service)) c.service = service
      const scope = lines(form.get("scope"), 20)
      if (form.get("resetScope") === "1") c.scope = SERVICE_PRESETS[serviceOf(c)].scope
      else if (scope.length) c.scope = scope
      c.welcomeNote = str(form, "welcomeNote", 600)
      c.weeklyEmails = form.get("weeklyEmails") === "1"
      await saveClient(c)
      return back(request, c.id, "Details saved.")
    }
    case "welcome": {
      if (!c.client.email) return back(request, c.id, "Add the client's email first.")
      const ok = await sendClientEmail(c, welcomeEmail(c))
      if (!ok) return back(request, c.id, "The welcome email didn't send. Check RESEND_API_KEY on this deployment.")
      c.welcomeSentAt = new Date().toISOString()
      await saveClient(c)
      return back(request, c.id, `Welcome email sent to ${c.client.email}.`)
    }
    case "audit": {
      const publish = String(form.get("publish") || "0")
      const previous = new Map((c.audit?.findings ?? []).map((f) => [f.title.toLowerCase(), f]))
      const findings: AuditFinding[] = lines(form.get("findings"), 20).map((line) => {
        const [title = "", meaning = "", action = "", status = ""] = line.split("|").map((p) => p.trim())
        const before = previous.get(title.toLowerCase())
        return {
          id: before?.id ?? newUpdateId(),
          title: title.slice(0, 160),
          meaning: meaning.slice(0, 400),
          action: action.slice(0, 400),
          status: isFindingStatus(status.toLowerCase()) ? (status.toLowerCase() as AuditFinding["status"]) : (before?.status ?? "next"),
        }
      }).filter((f) => f.title)
      c.audit = {
        ...c.audit,
        summary: str(form, "summary", 1500),
        wins: lines(form.get("wins"), 12),
        findings,
      }
      let done = "Check-up saved as a draft."
      if (publish !== "0") {
        if (!c.audit.summary) return back(request, c.id, "Add a summary before publishing.")
        c.audit.publishedAt = new Date().toISOString()
        if (c.stage === "welcome" || c.stage === "audit") c.stage = "setup"
        done = "Check-up published on the dashboard."
        if (publish === "email") {
          const ok = c.client.email ? await sendClientEmail(c, auditEmail(c)) : false
          if (ok) c.audit.emailedAt = new Date().toISOString()
          done = ok ? `Check-up published and emailed to ${c.client.email}.` : "Check-up published, but the email didn't send."
        }
      }
      await saveClient(c)
      return back(request, c.id, done)
    }
    case "finding-status": {
      for (const f of c.audit?.findings ?? []) {
        const v = String(form.get(`status-${f.id}`) || "")
        if (isFindingStatus(v)) f.status = v
      }
      await saveClient(c)
      return back(request, c.id, "Statuses saved. The dashboard shows them now.", "#audit")
    }
    case "update": {
      const title = str(form, "title", 160)
      const category = str(form, "category", 20)
      const date = str(form, "date", 10)
      if (!title) return back(request, c.id, "Add what changed.")
      c.updates.push({
        id: newUpdateId(),
        date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : nzToday(),
        at: new Date().toISOString(),
        category: isCategory(category) ? category : "other",
        title,
        detail: str(form, "detail", 600),
      })
      let done = "Change logged. It's on the dashboard now."
      if (form.get("email") === "1") {
        const sent = await sendPendingUpdates(c)
        done = sent ? `Change logged and emailed (${sent} change${sent === 1 ? "" : "s"}).` : "Change logged, but the email didn't send."
      }
      await saveClient(c)
      return back(request, c.id, done, "#changes")
    }
    case "delete-update": {
      const id = str(form, "id", 40)
      c.updates = c.updates.filter((u) => u.id !== id)
      await saveClient(c)
      return back(request, c.id, "Change removed.", "#changes")
    }
    case "send-updates": {
      const sent = await sendPendingUpdates(c)
      await saveClient(c)
      return back(request, c.id, sent ? `Emailed ${sent} change${sent === 1 ? "" : "s"} to ${c.client.email}.` : "Nothing was sent.", "#changes")
    }
    case "month": {
      const month = str(form, "month", 7)
      const spend = cents(form.get("spend"))
      const clicks = int(form.get("clicks"))
      const leads = int(form.get("leads"))
      if (!/^\d{4}-\d{2}$/.test(month) || spend === undefined || clicks === undefined || leads === undefined)
        return back(request, c.id, "Check the month, spend, clicks and leads.")
      const stats = { month, spend, clicks, leads, note: str(form, "note", 600) }
      c.months = [...c.months.filter((m) => m.month !== month), stats]
      let done = `${monthName(month)} saved.`
      if (form.get("email") === "1") {
        const ok = c.client.email ? await sendClientEmail(c, reportEmail(c, stats)) : false
        if (ok) Object.assign(stats, { emailedAt: new Date().toISOString() })
        done = ok ? `${monthName(month)} saved and the report emailed.` : `${monthName(month)} saved, but the email didn't send.`
      }
      await saveClient(c)
      return back(request, c.id, done)
    }
    case "delete-month": {
      const month = str(form, "month", 7)
      c.months = c.months.filter((m) => m.month !== month)
      await saveClient(c)
      return back(request, c.id, "Month removed.")
    }
  }
  return back(request, c.id, "Nothing changed.")
}

export const dynamic = "force-dynamic"
