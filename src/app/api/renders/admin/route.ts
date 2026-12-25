/**
 * Karan's review pages for render jobs (plain HTML, no framework UI).
 *
 *   GET  /api/renders/admin   when not signed in, offers to email Karan a sign-in link;
 *        HttpOnly cookie for /api/renders and redirects to the same URL without it, so the token
 *        never stays in the address bar, history, referrers or analytics
 *   GET  /api/renders/admin                  list of recent jobs
 *   GET  /api/renders/admin?job=<id>         one job
 *   POST /api/renders/admin?job=<id>, form actions:
 *     draft   — make AI drafts (one per line of "views"), optional extra note
 *     publish — pick drafts for the client's watermarked preview, set the price (NZD) and a
 *               message, then email the client their private review link
 *     reply   — answer the client's comments (optionally emailing them)
 *     attach  — add renders Karan uploaded himself on the studio page (/renders/studio/<id>)
 *     deposit — set the total price and ask for a deposit (emails the client a link to pay it)
 *     status  — mark the job paid (outside Stripe) or delivered
 *     make-4k — make missing 4K files, then copy the files to Google Drive
 *     drive   — copy a paid job's files to Google Drive now (render-drive.ts)
 *   Without a job: payment-test (NZ$1 live checkout test), storage (recount Vercel storage), tidy
 *   (run the daily Drive tidy now).
 *
 * Nothing goes to the client except through "publish". The token is the only gate, so keep it
 * long and private.
 */
import { after, NextResponse } from "next/server"
import { put } from "@vercel/blob"

import { rendersPreviewHref, rendersRoute } from "@/content/v4/renders"
import { sendPurchase } from "@/lib/v4/render-purchase"
import { expireSession, stripeConfigured, stripeTestMode } from "@/lib/v4/render-stripe"
import { needsFourK } from "@/lib/v4/render-4k"
import {
  BLOB_WARN_SHARE,
  blobLimitBytes,
  countStorage,
  driveClientConfigured,
  driveConfigured,
  driveFolderUrl,
  loadDriveToken,
  mb,
  needsHandover,
  readStored,
  storageState,
  STALE_DAYS,
  WORKING_KEEP_DAYS,
} from "@/lib/v4/render-drive"
import { finishPaidJob, finishPaidJobQuietly, tidyRenders } from "@/lib/v4/render-finish"
import { DEFAULT_VIEWS, makeDrafts } from "@/lib/v4/render-drafts"
import {
  balanceDue,
  belowFourK,
  DEPOSIT_PACKS,
  depositPaid,
  esc,
  firstName,
  formatNzd,
  geminiConfigured,
  isPaid,
  measureImage,
  newCommentId,
  newJobId,
  newJobKey,
  packAmount,
  RENDER_COMMENT_MAX,
  RENDER_TERMS_VERSION,
  renderFinalsPrefix,
  uploadedFile,
  listJobs,
  loadJob,
  packLabel,
  pixelSize,
  setStatus,
  sourceLine,
  saveJob,
  sendEmail,
  siteOrigin,
  type RenderJob,
} from "@/lib/v4/renders"
import { isAdmin, loginPage, logout, sendSignInLink } from "@/lib/v4/admin-auth"
import { brandEmail } from "@/lib/v4/render-email"

export const maxDuration = 300

const deny = () => NextResponse.json({ error: "Not found" }, { status: 404 })

const HEAD = `<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1">`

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

/** True when the client's latest comment has no reply from Karan after it. */
const unanswered = (j: RenderJob) => (j.comments ?? []).at(-1)?.from === "client"

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

/** "1,190" or "1190.50" typed by Karan, as NZD cents; undefined if it isn't a sensible price. */
function cents(v: FormDataEntryValue | null) {
  const dollars = Number(String(v ?? "").replace(/[$,\s]/g, ""))
  return Number.isFinite(dollars) && dollars >= 1 && dollars <= 100000 ? Math.round(dollars * 100) : undefined
}
const dollarsField = (c: number | undefined) => (c ? String(c / 100) : "")

const STATUS: Record<RenderJob["status"], [string, string]> = {
  received: ["New", "new"],
  drafting: ["Drafting", "work"],
  "in-review": ["Drafts ready", "work"],
  "preview-sent": ["Preview sent", "wait"],
  approved: ["Approved", "wait"],
  paid: ["Paid", "done"],
  delivered: ["Delivered", "done"],
}
const pill = (j: RenderJob) => {
  const [label, tone] = STATUS[j.status] ?? [j.status, "new"]
  return `<span class="pill ${tone}">${esc(label)}</span>`
}

/** Numbered step badge; a tick once that step is done. */
const step = (n: number, done: boolean) => `<span class="step${done ? " done" : ""}"><span>${n}</span></span>`

type Tone = "act" | "alert" | "wait" | "done"
/** What the job needs next, who it's waiting on, and which section of the job page does it. */
function nextStep(j: RenderJob): { text: string; anchor: string; tone: Tone } {
  if (j.status === "delivered") return { text: "Delivered, nothing left to do", anchor: "activity", tone: "done" }
  if (unanswered(j)) return { text: "Reply to the client's comment", anchor: "comments", tone: "alert" }
  if (isPaid(j)) return { text: "Paid: send the files and mark it delivered", anchor: "finish", tone: "act" }
  if (j.approvedAt) return { text: "Approved, waiting on the client to pay", anchor: "finish", tone: "wait" }
  if (j.deposit && !j.deposit.paidAt) return { text: "Waiting on the client's deposit", anchor: "deposit", tone: "wait" }
  if (!j.deposit && DEPOSIT_PACKS.includes(j.pack) && j.previews.length === 0)
    return { text: "Confirm the brief and ask for the deposit", anchor: "deposit", tone: "act" }
  if (j.drafts.length === 0) return { text: "Make drafts or upload your renders", anchor: "drafts", tone: "act" }
  if (j.previews.length === 0 || j.status === "in-review") return { text: "Pick and publish the previews", anchor: "publish", tone: "act" }
  if (j.status === "preview-sent") return { text: "Waiting on the client's review", anchor: "comments", tone: "wait" }
  return { text: "Open the job", anchor: "brief", tone: "act" }
}
const needsYou = (j: RenderJob) => ["act", "alert"].includes(nextStep(j).tone)

/** Price for the job in cents: what Karan set, else the pack price. */
const totalOf = (j: RenderJob) => j.amount ?? packAmount[j.pack]
/** Money actually received, in cents, and whether any of it was a Stripe test payment. */
function received(j: RenderJob) {
  const dep = depositPaid(j)
  const final = j.paidAt ? (j.paidVia === "stripe" ? (j.payment?.amount ?? 0) : Math.max((totalOf(j) ?? 0) - dep, 0)) : 0
  const test = j.deposit?.livemode === false || j.payment?.livemode === false
  return { amount: dep + final, test }
}

const monthKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit" }).format(d)

/** Live money in this NZ calendar month (deposits and final payments), in cents. */
function paidThisMonth(jobs: RenderJob[]) {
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
      const amt = j.paidVia === "stripe" ? (j.payment?.amount ?? 0) : Math.max((totalOf(j) ?? 0) - depositPaid(j), 0)
      if (j.payment?.livemode === false) test += amt
      else live += amt
    }
  }
  return { live, test }
}

const ago = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 36) return `${hrs} hr${hrs === 1 ? "" : "s"} ago`
  const days = Math.round(hrs / 24)
  return days < 14 ? `${days} days ago` : when(iso)
}

/** Scalr brand for the admin pages: same fonts, colours and radii as scalr.co.nz. */
const STYLE = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#111212;--bg:#f5f5f5;--surface:#fff;--line:#d9d9d9;--muted:#636363;--navy:#4a5f86;--note:#fdebb4;--sans:"Plus Jakarta Sans",-apple-system,"Segoe UI",sans-serif;--mono:"DM Mono",ui-monospace,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.55 var(--sans);-webkit-font-smoothing:antialiased}
a{color:var(--ink)}.wrap{max-width:1120px;margin:0 auto;padding:20px 20px 64px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:28px}
.brand{font:600 28px/1 var(--sans);letter-spacing:-.02em;text-decoration:none}.brand small{font:500 12px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-left:10px;vertical-align:middle}
.label{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 10px}
h1{font:600 clamp(28px,4vw,44px)/1.1 var(--sans);letter-spacing:-.03em;margin:0 0 12px}h2{font:600 20px/1.25 var(--sans);letter-spacing:-.01em;margin:0 0 6px}
.meta{display:flex;flex-wrap:wrap;gap:8px;align-items:center;color:var(--muted);margin-bottom:8px}
.card{background:var(--surface);border-radius:24px;padding:24px;margin:12px 0}.card>.label{display:flex;gap:10px;align-items:center}
.step{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:999px;background:var(--ink);color:#fff;font:500 12px/1 var(--mono)}
.cols{display:grid;gap:12px}@media(min-width:900px){.cols{grid-template-columns:1fr 1fr}}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:12px 0}figure{margin:0;background:var(--bg);border-radius:16px;padding:8px}figure img{width:100%;border-radius:12px;display:block}figure label{font-weight:500;margin:8px 4px 2px}
label{display:block;margin:14px 0 6px;font-weight:600}label.check{display:flex;gap:10px;align-items:center;font-weight:500}
input[type=text],textarea,select{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit;background:#fff;color:var(--ink)}input:focus,textarea:focus,select:focus{outline:2px solid var(--navy);outline-offset:1px}
.row{display:grid;gap:12px}@media(min-width:700px){.row{grid-template-columns:1fr 1fr}}
button,.btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;background:var(--ink);color:#fff;border:0;border-radius:12px;padding:0 18px;font:500 13px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;margin-top:16px;text-decoration:none}
button:hover,.btn:hover{opacity:.85}button.ghost,.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}.top .btn{margin:0}
.muted{color:var(--muted)}.small{font-size:13px}.flash{background:var(--note);border-radius:14px;padding:14px 16px;margin:12px 0;font-weight:500}
.pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 10px;font:500 11px/1.2 var(--mono);letter-spacing:.06em;text-transform:uppercase;background:var(--bg);color:var(--ink)}
.pill.new{background:#e8edf6;color:var(--navy)}.pill.work{background:var(--note)}.pill.wait{background:#efeae0}.pill.done{background:#d6f5dd}.pill.test{background:var(--note)}.pill.alert{background:#fde2e2}
.facts{display:grid;grid-template-columns:140px 1fr;gap:8px 16px;margin:0}.facts dt{font:500 12px/1.6 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.facts dd{margin:0}
.thread{list-style:none;padding:0;margin:12px 0;display:grid;gap:8px}.c{border-radius:14px;padding:12px 16px;background:var(--bg)}.c.scalr{background:#e8edf6}.c p{margin:4px 0 0}
table{width:100%;border-collapse:collapse}th{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);text-align:left;padding:0 14px 10px}
td{padding:14px;border-top:1px solid var(--line);vertical-align:middle}td a{font-weight:600;text-decoration:none}tr:hover td{background:#fafafa}
.money{font-variant-numeric:tabular-nums}.link{word-break:break-all}
.step.done{background:#1f7a3d}.step.done::before{content:"✓"}.step.done span{display:none}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:20px 0 8px}
.tile{background:var(--surface);border-radius:20px;padding:18px 20px;text-decoration:none;display:block;border:1px solid transparent;transition:border-color .2s}
a.tile:hover{border-color:var(--line)}.tile b{display:block;font:600 30px/1.1 var(--sans);letter-spacing:-.02em;margin-top:6px}.tile .label{margin:0}
.toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:24px 0 4px}
.tabs{display:flex;flex-wrap:wrap;gap:6px}.tab{font:500 13px/1 var(--sans);padding:10px 14px;border-radius:999px;background:var(--surface);color:var(--ink);text-decoration:none;transition:background .2s}
.tab:hover{background:#ebebeb}.tab.on{background:var(--ink);color:#fff}.tab.on:hover{background:#272727}.tab span{opacity:.6;margin-left:4px}
.search{display:flex;gap:6px}.search input{width:240px;min-height:40px;padding:8px 14px;border-radius:999px}.search button{margin:0;min-height:40px;border-radius:999px}
.next{display:flex;align-items:center;justify-content:space-between;gap:12px;border-radius:18px;padding:16px 20px;margin:16px 0;text-decoration:none;font-weight:600;transition:filter .2s}
.next:hover{filter:brightness(.97)}.next.act{background:#e8edf6;color:var(--navy)}.next.alert{background:#fde2e2;color:#8a1c1c}.next.wait{background:#efeae0}.next.done{background:#d6f5dd;color:#1f5a32}
.next small{display:block;font:500 11px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;opacity:.75;margin-bottom:2px}
.actions{display:flex;flex-wrap:wrap;gap:8px}.actions .btn,.actions button{margin:0;min-height:40px;padding:0 14px}
.nextcell{font-weight:500}.nextcell.alert{color:#8a1c1c}.nextcell.wait,.nextcell.done{color:var(--muted)}
.client{display:flex;align-items:center;gap:12px}.thumb{width:56px;height:38px;border-radius:8px;object-fit:cover;background:var(--bg);flex:none}
.thumb.empty{display:inline-flex;align-items:center;justify-content:center;font:500 10px/1 var(--mono);color:var(--muted)}
tr.go{cursor:pointer}
.timeline{list-style:none;margin:0;padding:0;display:grid;gap:10px}.timeline li{display:grid;grid-template-columns:120px 1fr;gap:12px}.timeline time{font:500 12px/1.6 var(--mono);color:var(--muted)}
.copied{background:#1f7a3d!important;color:#fff!important}
@media(max-width:700px){table,tbody,tr,td{display:block}tr:first-child{display:none}td{border:0;padding:4px 0}tr{border-top:1px solid var(--line);padding:12px 0}.search input{width:100%}.timeline li{grid-template-columns:1fr}}
</style>`

function shell(title: string, body: string, back = false) {
  return `<!doctype html><html lang="en"><head>${HEAD}<title>${esc(title)}</title>${STYLE}</head><body><div class="wrap">
<header class="top"><a class="brand" href="/api/renders/admin">Scalr<small>Renders admin</small></a><span class="actions">${back ? `<a class="btn ghost" href="/api/renders/admin">All jobs</a>` : ""}<a class="btn ghost" href="/api/renders/admin?logout=1">Sign out</a></span></header>
${body}</div></body></html>`
}

function commentsSection(job: RenderJob, q: (extra: string) => string) {
  const label = (pathname: string) => {
    const i = job.previews.findIndex((p) => p.pathname === pathname)
    return i >= 0 ? `Image ${i + 1}: ${job.previews[i].label}` : "General"
  }
  const list = (job.comments ?? [])
    .map(
      (c) =>
        `<li class="c ${c.from}"><span class="muted small">${c.from === "client" ? esc(job.client.name) : "You"} · ${esc(label(c.image))} · ${esc(when(c.at))}</span><p>${esc(c.text).replace(/\n/g, "<br>")}</p></li>`
    )
    .join("")
  const options = [`<option value="">General</option>`, ...job.previews.map((p, i) => `<option value="${esc(p.pathname)}">Image ${i + 1}: ${esc(p.label)}</option>`)].join("")
  return `<section class="card" id="comments"><p class="label">${step(5, Boolean(job.approvedAt) || isPaid(job))}Client comments ${job.approvedAt ? `<span class="pill done">Approved ${esc(when(job.approvedAt))}</span>` : ""}${unanswered(job) ? `<span class="pill alert">Needs a reply</span>` : ""}</p>
<ul class="thread">${list || `<li class="muted">No comments yet.</li>`}</ul>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="reply">
<div class="row"><div><label>Reply about</label><select name="image">${options}</select></div><div></div></div>
<label>Your reply</label><textarea name="text" rows="3" maxlength="${RENDER_COMMENT_MAX}" required></textarea>
<label class="check"><input type="checkbox" name="notify" value="1" checked> Email the client that you replied</label>
<button>Post reply</button></form></section>`
}

const VIEWS = [
  ["needs", "Needs you"],
  ["waiting", "Waiting on client"],
  ["done", "Paid and delivered"],
  ["all", "All"],
] as const
type ListView = (typeof VIEWS)[number][0]
const inView = (j: RenderJob, v: ListView) =>
  v === "all" ? true : v === "needs" ? needsYou(j) : v === "done" ? nextStep(j).tone === "done" : nextStep(j).tone === "wait"

function moneyCell(j: RenderJob) {
  const total = totalOf(j)
  const got = received(j)
  const state = j.paidAt
    ? `<span class="pill done">Paid${got.test ? " · test" : ""}</span>`
    : j.deposit?.paidAt
      ? `<span class="pill done">Deposit in${j.deposit.livemode === false ? " · test" : ""}</span>`
      : j.deposit
        ? `<span class="pill wait">Deposit asked</span>`
        : ""
  return `<span class="money">${total ? esc(formatNzd(total)) : `<span class="muted">No price</span>`}</span>${state ? `<div>${state}</div>` : ""}`
}

type Storage = Awaited<ReturnType<typeof storageState>>

/** "Storage: 312 MB of 1024 MB" with a warning past 70%, and whether Google Drive is connected. */
function storageLine(storage: Storage) {
  const limit = blobLimitBytes()
  const used = storage
    ? `Vercel storage: ${esc(mb(storage.bytes))} of ${esc(mb(limit))}${storage.bytes / limit >= BLOB_WARN_SHARE ? ` <span class="pill alert">Over ${Math.round(BLOB_WARN_SHARE * 100)}%</span>` : ""} <span class="muted small">counted ${esc(ago(storage.countedAt))}</span>`
    : `Vercel storage: not counted yet`
  const drive = driveConfigured()
    ? `Google Drive <span class="pill done">Connected</span> <a class="small" href="/api/renders/drive-connect">Reconnect</a>`
    : driveClientConfigured()
      ? `Google Drive <span class="pill wait">Not connected</span> <a class="btn" href="/api/renders/drive-connect">Connect Google Drive</a>`
      : `Google Drive <span class="pill wait">Not connected</span>`
  return `${used} · ${drive}`
}

function jobList(jobs: RenderJob[], url: URL, storage: Storage = null, flash = "") {
  const q = (url.searchParams.get("q") || "").trim().toLowerCase()
  const asked = url.searchParams.get("view") as ListView | null
  const counts = Object.fromEntries(VIEWS.map(([v]) => [v, jobs.filter((j) => inView(j, v)).length])) as Record<ListView, number>
  const view: ListView = asked && VIEWS.some(([v]) => v === asked) ? asked : counts.needs ? "needs" : "all"
  const matches = (j: RenderJob) =>
    !q || [j.id, j.client.name, j.client.business, j.client.email, packLabel[j.pack]].some((f) => (f || "").toLowerCase().includes(q))
  const shown = jobs
    .filter((j) => inView(j, view) && matches(j))
    .sort((a, b) => Number(needsYou(b)) - Number(needsYou(a)) || +new Date(b.updatedAt) - +new Date(a.updatedAt))

  const month = paidThisMonth(jobs)
  const openValue = jobs.filter((j) => !isPaid(j)).reduce((sum, j) => sum + Math.max((totalOf(j) ?? 0) - depositPaid(j), 0), 0)
  const tiles = `<div class="tiles">
<a class="tile" href="?view=needs"><p class="label">Needs you</p><b>${counts.needs}</b></a>
<a class="tile" href="?view=waiting"><p class="label">Waiting on clients</p><b>${counts.waiting}</b></a>
<div class="tile"><p class="label">Paid this month</p><b class="money">${esc(formatNzd(month.live))}</b>${month.test ? `<span class="muted small">plus ${esc(formatNzd(month.test))} in test payments</span>` : ""}</div>
<div class="tile"><p class="label">Still to collect</p><b class="money">${esc(formatNzd(openValue))}</b><span class="muted small">across open jobs</span></div>
</div>`

  const tabs = VIEWS.map(
    ([v, label]) => `<a class="tab${v === view ? " on" : ""}" href="?view=${v}${q ? `&q=${encodeURIComponent(q)}` : ""}">${label}<span>${counts[v]}</span></a>`
  ).join("")

  const rows = shown
    .map((j) => {
      const n = nextStep(j)
      const href = `/api/renders/admin?job=${esc(j.id)}`
      const thumbIndex = j.previews.length ? j.drafts.findIndex((d) => d.pathname === j.previews[0].pathname) : j.drafts.length ? 0 : -1
      const thumb =
        thumbIndex >= 0
          ? `<img class="thumb" src="/api/renders/file?job=${esc(j.id)}&d=${thumbIndex}" alt="" loading="lazy">`
          : `<span class="thumb empty">${j.files.length} file${j.files.length === 1 ? "" : "s"}</span>`
      return `<tr class="go" data-href="${href}"><td><div class="client">${thumb}<div><a href="${href}">${esc(j.client.business || j.client.name)}</a><div class="muted small">${esc(j.client.business ? j.client.name : j.client.email)}</div></div></div></td>
<td><span class="nextcell ${n.tone}">${esc(n.text)}</span><div>${pill(j)}</div></td><td>${esc(packLabel[j.pack])}</td><td>${moneyCell(j)}</td><td class="muted small" title="${esc(when(j.updatedAt))}">${esc(ago(j.updatedAt))}</td></tr>`
    })
    .join("")

  const empty = q
    ? `No jobs match "${esc(q)}". <a href="?view=all">Clear the search</a>.`
    : view === "needs"
      ? "Nothing needs you right now."
      : jobs.length
        ? "No jobs here."
        : "No jobs yet. They appear here when someone sends plans from scalr.co.nz/renders."

  return html(
    shell(
      "Render jobs",
      `<p class="label">[ Render jobs ]</p><h1>${counts.needs ? `${counts.needs} job${counts.needs === 1 ? "" : "s"} need${counts.needs === 1 ? "s" : ""} you` : "You're all caught up"}</h1>
<p class="meta">${jobs.length} job${jobs.length === 1 ? "" : "s"} in total · Payments: ${stripeConfigured() ? `Stripe${stripeTestMode() ? ` <span class="pill test">Test mode</span>` : ` <span class="pill done">Live</span>`}` : "Stripe not set up"}</p>
<p class="meta">${storageLine(storage)}</p>
${flash ? `<p class="flash">${esc(flash)}</p>` : ""}
${tiles}
<form method="post" action="/api/renders/admin" onsubmit="return confirm('Make a NZ$1 test job and open its payment page?')"><input type="hidden" name="action" value="payment-test"><button class="ghost">Make a $1 payment test</button> <span class="muted small">Opens a private review page priced at $1, paid through the real checkout. Refund it in Stripe after.</span></form>
<form method="post" action="/api/renders/admin"><button class="ghost" name="action" value="storage">Recount storage</button> ${driveConfigured() ? `<button class="ghost" name="action" value="tidy">Run the Drive tidy now</button> ` : ""}<span class="muted small">${driveConfigured() ? `The tidy runs daily: paid jobs go to Drive, plans and drafts leave Vercel ${WORKING_KEEP_DAYS} days after payment, unpaid jobs after ${STALE_DAYS} days quiet.` : driveClientConfigured() ? "Press Connect Google Drive above, sign in with your Google account and allow access. Paid jobs then move out of Vercel by themselves." : "Add the Google client ID and secret in Vercel (docs/renders/google-drive.md), then a Connect Google Drive button appears here."}</span></form>
<div class="toolbar"><nav class="tabs" aria-label="Filter jobs">${tabs}</nav>
<form class="search" method="get"><input type="hidden" name="view" value="all"><input type="text" name="q" value="${esc(q)}" placeholder="Search name, email or job" aria-label="Search jobs"><button>Search</button></form></div>
<section class="card">${rows ? `<table><tr><th>Client</th><th>Next step</th><th>Pack</th><th>Price</th><th>Updated</th></tr>${rows}</table>` : `<p class="muted">${empty}</p>`}</section>
<script>document.querySelectorAll("tr.go").forEach(function(r){r.addEventListener("click",function(e){if(e.target.closest("a"))return;location.href=r.dataset.href})})</script>`
    )
  )
}

function page(job: RenderJob, flash = "") {
  const q = (extra: string) => `/api/renders/admin?job=${job.id}${extra}`
  const img = (i: number) => `/api/renders/file?job=${job.id}&d=${i}`
  const previewUrl = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
  const paid = isPaid(job)
  const d = job.deposit
  const total = job.amount ?? packAmount[job.pack]
  const payState = job.paidAt
    ? `<span class="pill done">Paid ${esc(when(job.paidAt))}${job.paidVia === "stripe" ? ` · Stripe${job.payment?.livemode === false ? " test" : ""} · ${esc(formatNzd(job.payment?.amount ?? 0))}` : " · marked by you"}</span>`
    : ""

  const depositCard = paid
    ? ""
    : d?.paidAt
      ? `<section class="card" id="deposit"><p class="label">${step(2, true)}Deposit</p><h2>${esc(formatNzd(d.amount))} deposit paid</h2><p class="muted">${esc(when(d.paidAt))}${d.livemode === false ? " · Stripe test payment" : ""}. The client pays the balance of ${esc(formatNzd(balanceDue(job) ?? 0))} when they approve.</p></section>`
      : `<section class="card" id="deposit"><p class="label">${step(2, false)}Deposit ${d ? `<span class="pill wait">Asked ${esc(when(d.requestedAt))}</span>` : ""}</p>
<h2>${d ? `Waiting on a ${esc(formatNzd(d.amount))} deposit` : "Ask for a deposit before you start"}</h2>
<p class="muted">${DEPOSIT_PACKS.includes(job.pack) ? "Your terms take 50% up front on this pack. Confirm the brief with the client first, then ask for it here." : "Single home pays everything on approval, so you can skip this step unless you've agreed a deposit."}</p>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="deposit">
<div class="row"><div><label>Total price, NZD</label><input type="text" name="total" inputmode="decimal" value="${esc(dollarsField(total))}" placeholder="2490"></div>
<div><label>Deposit, NZD</label><input type="text" name="deposit" inputmode="decimal" value="${esc(dollarsField(d?.amount ?? (total ? Math.round(total / 2) : undefined)))}" placeholder="1245"></div></div>
<label class="check"><input type="checkbox" name="notify" value="1" checked> Email the client a link to pay the deposit</label>
<button>${d ? "Update the deposit" : "Ask for the deposit"}</button></form></section>`

  const n = nextStep(job)
  const got = received(job)
  const bal = balanceDue(job)
  const events: [string, string][] = [
    [job.createdAt, `Plans received (${job.files.length} file${job.files.length === 1 ? "" : "s"})`],
    ...(job.deposit ? ([[job.deposit.requestedAt, `Deposit of ${formatNzd(job.deposit.amount)} asked for`]] as [string, string][]) : []),
    ...(job.deposit?.paidAt ? ([[job.deposit.paidAt, `Deposit paid${job.deposit.livemode === false ? " (test)" : ""}`]] as [string, string][]) : []),
    ...(job.comments ?? []).map((c) => [c.at, c.from === "client" ? `${firstName(job.client.name)} commented` : "You replied"] as [string, string]),
    ...(job.approvedAt ? ([[job.approvedAt, "Client approved the previews"]] as [string, string][]) : []),
    ...(job.paidAt ? ([[job.paidAt, job.paidVia === "stripe" ? `Paid by card${job.payment?.livemode === false ? " (test)" : ""}` : "Marked paid by you"]] as [string, string][]) : []),
  ]
  events.sort((a, b) => +new Date(b[0]) - +new Date(a[0]))
  const timeline = events
    .slice(0, 12)
    .map(([at, text]) => `<li><time datetime="${esc(at)}">${esc(when(at))}</time><span>${esc(text)}</span></li>`)
    .join("")

  const body = `<p class="label">[ ${esc(packLabel[job.pack])} ]</p>
<h1>${esc(job.client.business || job.client.name)}</h1>
<p class="meta">${pill(job)} ${payState} ${unanswered(job) ? `<span class="pill alert">Needs a reply</span>` : ""} <span class="small">Job ${esc(job.id)} · updated ${esc(ago(job.updatedAt))}</span></p>
${flash ? `<p class="flash">${esc(flash)}</p>` : ""}
<a class="next ${n.tone}" href="#${n.anchor}"><span><small>${n.tone === "wait" ? "Waiting" : n.tone === "done" ? "All done" : "Next step"}</small>${esc(n.text)}</span><span aria-hidden="true">&darr;</span></a>
<div class="actions">
<a class="btn" href="${esc(previewUrl)}" target="_blank" rel="noopener">Open client page</a>
<button type="button" class="ghost" data-copy="${esc(previewUrl)}">Copy client link</button>
<a class="btn ghost" href="mailto:${esc(job.client.email)}?subject=${encodeURIComponent(`Your ${packLabel[job.pack]} renders`)}">Email ${esc(firstName(job.client.name))}</a>
</div>
<div class="cols">
<section class="card" id="brief"><p class="label">${step(1, true)}Brief</p>
<dl class="facts"><dt>Client</dt><dd>${esc(job.client.name)}${job.client.business ? `, ${esc(job.client.business)}` : ""}<br><a href="mailto:${esc(job.client.email)}">${esc(job.client.email)}</a></dd>
<dt>Notes</dt><dd>${esc(job.notes || "(none)").replace(/\n/g, "<br>")}</dd>
<dt>Files</dt><dd>${job.files.map((f) => esc(f.name)).join("<br>") || "(none)"}</dd>
<dt>Came from</dt><dd>${esc(sourceLine(job.source))}</dd>
<dt>Terms</dt><dd>${job.termsAcceptedAt ? `Agreed ${esc(when(job.termsAcceptedAt))} (version ${esc(job.termsVersion || "")}), buying for a business` : `<span class="muted">Ordered before the terms tick box</span>`}</dd></dl></section>
<div>
<section class="card" id="money"><p class="label">Money</p>
<dl class="facts"><dt>Price</dt><dd class="money">${total ? esc(formatNzd(total)) : `<span class="muted">Not set</span>`}</dd>
<dt>Deposit</dt><dd>${d ? `${esc(formatNzd(d.amount))} · ${d.paidAt ? `paid ${esc(when(d.paidAt))}` : "not paid yet"}` : `<span class="muted">None</span>`}</dd>
<dt>Balance</dt><dd class="money">${isPaid(job) ? "Nothing owing" : esc(formatNzd(bal ?? 0))}</dd>
<dt>Received</dt><dd class="money">${esc(formatNzd(got.amount))}${got.test ? ` <span class="pill test">Includes test</span>` : ""}</dd>
<dt>Payments</dt><dd class="small">${stripeConfigured() ? `Stripe Checkout${stripeTestMode() ? ` <span class="pill test">Test mode</span>` : ` <span class="pill done">Live</span>`}` : "Stripe isn't set up, so the fallback link is used"}</dd></dl></section>
<section class="card" id="activity"><p class="label">Activity</p><ul class="timeline">${timeline}</ul></section>
</div>
</div>
${depositCard}
<div class="cols" id="drafts"><section class="card"><p class="label">${step(3, job.drafts.length > 0)}Make AI drafts</p>${geminiConfigured() ? "" : `<p class="flash">GEMINI_API_KEY isn't set yet, so drafting is off.</p>`}
<form method="post" action="${q("")}"><input type="hidden" name="action" value="draft">
<label>Views, one per line</label><textarea name="views" rows="3">${esc(DEFAULT_VIEWS.join("\n"))}</textarea>
<label>Extra direction (optional)</label><input type="text" name="note" placeholder="e.g. dusk light, darker cladding">
<button>Make drafts</button></form></section>
<section class="card"><p class="label">${step(3, job.drafts.length > 0)}Or upload your own</p><h2>Made the finals yourself?</h2><p class="muted">Upload full-resolution files from AI Studio or anywhere else. They appear below as drafts you can publish, and clients download exactly what you upload.</p>
<a class="btn" href="${esc(`${rendersRoute}/studio/${job.id}`)}">Upload renders</a></section></div>
<section class="card" id="publish"><p class="label">${step(4, job.previews.length > 0 && job.status !== "in-review")}Pick and publish previews <span class="muted">(${job.drafts.length} draft${job.drafts.length === 1 ? "" : "s"})</span></p>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="publish"><div class="grid">
${job.drafts.map((dr, i) => `<figure><img src="${img(i)}" alt="Draft ${i + 1}"><label class="check"><input type="checkbox" name="pick" value="${i}" ${job.previews.some((p) => p.pathname === dr.pathname) ? "checked" : ""}> ${i + 1}. ${esc(dr.label)}</label>${dr.width && dr.height ? `<span class="pill${belowFourK(dr) ? "" : " done"}">${esc(pixelSize(dr))}${belowFourK(dr) ? " · 4K made after payment" : " · 4K"}</span>` : ""}</figure>`).join("") || `<p class="muted">No drafts yet.</p>`}
</div>
<div class="row"><div><label>Total price, NZD <span class="muted small">(no GST)</span></label><input type="text" name="amount" inputmode="decimal" value="${esc(dollarsField(total))}" placeholder="1190">
${d?.paidAt ? `<p class="muted small">The client pays this less their ${esc(formatNzd(d.amount))} deposit.</p>` : ""}</div>
<div><label>Fallback payment link <span class="muted small">(only if Stripe isn't set up)</span></label><input type="text" name="paymentUrl" value="${esc(job.paymentUrl || process.env.RENDERS_DEFAULT_PAYMENT_URL || "")}" placeholder="https://buy.stripe.com/..."></div></div>
<label>Message to the client</label><textarea name="message" rows="3">${esc(job.message || "Here are your previews. Tell me what you'd like changed, or approve them to unlock the full-resolution files.")}</textarea>
<label class="check"><input type="checkbox" name="notify" value="1" checked> Email the client their preview link</label>
<button>Publish previews</button></form>
<p class="muted small">Client's review page: <a class="link" href="${esc(previewUrl)}">${esc(previewUrl)}</a></p></section>
${commentsSection(job, q)}
${isPaid(job) ? fourKSection(job, q) : ""}
${job.drive?.folderId || isPaid(job) ? driveSection(job, q) : ""}
<section class="card" id="finish"><p class="label">${step(6, job.status === "delivered")}Finish</p><p class="muted">Use Mark paid only for money that came in outside Stripe, such as a bank transfer. Card payments mark themselves.</p>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="status">${isPaid(job) ? "" : `<button name="status" value="paid" class="ghost" data-confirm="Mark this job paid? Only do this for money that came in outside Stripe.">Mark paid</button> `}<button name="status" value="delivered" ${job.status === "delivered" ? "disabled" : ""} data-confirm="Mark this job delivered?">${job.status === "delivered" ? "Delivered" : "Mark delivered"}</button></form></section>
<script>
document.querySelectorAll("[data-copy]").forEach(function(b){b.addEventListener("click",function(){navigator.clipboard.writeText(b.dataset.copy).then(function(){var t=b.textContent;b.textContent="Copied";b.classList.add("copied");setTimeout(function(){b.textContent=t;b.classList.remove("copied")},1600)})})});
document.querySelectorAll("[data-confirm]").forEach(function(b){b.addEventListener("click",function(e){if(!confirm(b.dataset.confirm))e.preventDefault()})});
</script>`
  return html(shell(`Render job ${job.id}`, body, true))
}

const TITLE = "Renders admin"

/** Paid jobs: which approved images have their 4K file, with a button to make any that are missing. */
function fourKSection(job: RenderJob, q: (s: string) => string) {
  const rows = job.previews
    .map((p, i) => {
      const done = p.fourK
      return `<li>Image ${i + 1}: ${esc(p.label)} · ${done ? `<span class="pill done">4K ready${done.width && done.height ? ` · ${done.width} × ${done.height}` : ""}${done.pathname === p.pathname ? " · already 4K" : ""}</span>` : `<span class="pill wait">Not made yet</span>`}</li>`
    })
    .join("")
  const missing = job.previews.some((p) => !p.fourK)
  return `<section class="card" id="four-k"><p class="label">4K files</p><h2>${missing ? "Some 4K files aren't made yet" : "All 4K files are ready"}</h2>
<p class="muted">Images below 4K are upscaled by Gemini from the approved image after payment (about US$0.11 each). Check them against the preview, since an AI upscale can shift small details.</p>
<ul class="plain">${rows}</ul>
${missing ? `<form method="post" action="${q("")}"><input type="hidden" name="action" value="make-4k"><button>Make missing 4K files</button></form>` : ""}</section>`
}

/** Where the job's files are in Google Drive, and what's still in Vercel. */
function driveSection(job: RenderJob, q: (s: string) => string) {
  const d = job.drive
  if (!driveConfigured()) {
    return `<section class="card" id="drive"><p class="label">Google Drive</p><h2>Drive isn't connected</h2><p class="muted">The client downloads from Vercel for now. Connect Drive from the jobs list and paid jobs move there by themselves.</p></section>`
  }
  const rows = job.previews
    .map((p, i) => `<li>Image ${i + 1}: ${esc(p.label)} · ${p.delivery ? `<span class="pill done">In Drive · 4K, Full HD, Web</span>` : `<span class="pill wait">Not in Drive yet</span>`}</li>`)
    .join("")
  const allIn = job.previews.length > 0 && job.previews.every((p) => p.delivery)
  const clearOn =
    job.paidAt && !d?.workingClearedAt ? new Date(+new Date(job.paidAt) + WORKING_KEEP_DAYS * 86400000).toISOString() : ""
  const facts = [
    d?.folderId ? `<a class="link" href="${esc(driveFolderUrl(d.folderId))}" target="_blank" rel="noopener">Open the job folder in Drive</a>` : "",
    d?.deliveryFolderId ? `<a class="link" href="${esc(driveFolderUrl(d.deliveryFolderId))}" target="_blank" rel="noopener">Delivery folder</a> <span class="muted small">(anyone with the link can view)</span>` : "",
    d?.workingClearedAt
      ? `Plans and drafts moved to Drive ${esc(when(d.workingClearedAt))}`
      : clearOn
        ? `Plans and drafts stay in Vercel until about ${esc(when(clearOn))}, for change requests, then move to Drive`
        : "",
    d?.archivedAt ? `Archived to Drive ${esc(when(d.archivedAt))}` : "",
    d?.missing?.length ? `${d.missing.length} file(s) were already gone from Vercel before Drive was set up` : "",
  ].filter(Boolean)
  return `<section class="card" id="drive"><p class="label">Google Drive</p><h2>${allIn ? "Files delivered from Drive" : isPaid(job) ? "Files not in Drive yet" : "Archived in Drive"}</h2>
<p class="muted">Once every image has its 4K file, the 4K, Full HD and Web files go to the job's Delivery folder and the client downloads from there. Then the Vercel copies are deleted.</p>
${rows ? `<ul class="plain">${rows}</ul>` : ""}
${facts.length ? `<ul class="plain">${facts.map((f) => `<li>${f}</li>`).join("")}</ul>` : ""}
${needsHandover(job) || (isPaid(job) && !allIn) ? `<form method="post" action="${q("")}"><input type="hidden" name="action" value="drive"><button>Copy to Drive now</button></form>` : ""}</section>`
}

/**
 * Makes a NZ$1 job for testing live payments end to end: one sample image published as its
 * preview, priced at $1, with Karan as the client. It then opens the client's review page, where
 * he approves and pays through the same checkout and webhook as a real job. Admin only, so the
 * page can't be found or used by anyone else.
 */
async function paymentTest(request: Request) {
  const origin = new URL(request.url).origin
  const sample = await fetch(`${origin}/v4/render-examples/example-street-render.webp`, { cache: "no-store" })
  if (!sample.ok) return html(shell("Payment test", `<h1>Couldn't make the test job</h1><p class="muted">The sample image didn't load (${sample.status}). Try again.</p>`, true))
  const id = newJobId()
  const pathname = `${renderFinalsPrefix(id)}payment-test.webp`
  await put(pathname, Buffer.from(await sample.arrayBuffer()), { access: "private", addRandomSuffix: false, contentType: "image/webp" })
  const image = { pathname, label: "Payment test image" }
  const now = new Date().toISOString()
  const job: RenderJob = {
    id,
    key: newJobKey(),
    createdAt: now,
    updatedAt: now,
    status: "preview-sent",
    client: {
      name: "Payment test",
      email: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
      business: "Scalr",
    },
    pack: "single",
    notes: "NZ$1 live payment test. Refund it in Stripe afterwards.",
    files: [],
    termsAcceptedAt: now,
    termsVersion: RENDER_TERMS_VERSION,
    drafts: [image],
    previews: [image],
    amount: 100,
    price: formatNzd(100),
    message: "Live payment test: approve this preview, then pay NZ$1. Refund it in Stripe afterwards.",
  }
  await saveJob(job)
  return NextResponse.redirect(new URL(rendersPreviewHref(job.id, job.key), origin), { status: 303 })
}

const DRIVE_FLASH: Record<string, string> = {
  connected: "Google Drive is connected. Press Run the Drive tidy now to check it: a Scalr Renders folder appears in your Drive.",
  refused: "Google Drive wasn't connected, because access wasn't allowed on Google's page.",
  "no-permission": "Google Drive wasn't connected: tick the Drive permission on Google's page and try again.",
  expired: "That Google sign-in took too long or came from another tab. Press Connect Google Drive again.",
  "no-client": "Add GOOGLE_DRIVE_CLIENT_ID and GOOGLE_DRIVE_CLIENT_SECRET in Vercel first.",
  failed: "Google didn't return access. Check the redirect address on the Google client, then try again.",
  "signed-out": "Sign in to admin first, then press Connect Google Drive.",
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  if (url.searchParams.has("logout")) return logout(request, "/api/renders/admin")
  if (!isAdmin(request)) return loginPage("/api/renders/admin", TITLE)
  await loadDriveToken()
  const id = url.searchParams.get("job")
  if (!id) return jobList(await listJobs(), url, await storageState().catch(() => null), DRIVE_FLASH[url.searchParams.get("drive") || ""] || "")
  const job = await loadJob(id)
  return job ? page(job) : deny()
}

export async function POST(request: Request) {
  if (!isAdmin(request)) {
    const login = await request.formData().catch(() => null)
    return login?.get("action") === "send-link" ? sendSignInLink(request, TITLE) : deny()
  }
  await loadDriveToken()
  const form = await request.formData()
  const action = String(form.get("action") || "")
  if (action === "payment-test") return paymentTest(request)
  if (action === "storage" || action === "tidy") {
    const url = new URL(request.url)
    if (action === "storage") {
      const st = await countStorage()
      return jobList(await listJobs(), url, st, `Counted ${st.files} file(s), ${mb(st.bytes)} in Vercel storage.`)
    }
    const r = await tidyRenders(await listJobs(1000))
    return jobList(await listJobs(), url, r.state, r.log.length ? `Tidy: ${r.log.join(" | ")}` : "Tidy: nothing to move.")
  }
  const found = await loadJob(new URL(request.url).searchParams.get("job") || "")
  if (!found) return deny()
  let job = found

  if (action === "draft") {
    const views = String(form.get("views") || "")
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 6)
    let flash: string
    try {
      const r = await makeDrafts(job.id, views.length ? views : DEFAULT_VIEWS, String(form.get("note") || "").slice(0, 1000))
      flash = `${r.made} draft(s) made.${r.errors.length ? ` Problems: ${r.errors.join(" | ")}` : ""}`
    } catch (err) {
      console.error("Render draft error", err)
      flash = "Drafting stopped with an error. Any drafts made before it are saved below."
    }
    job = (await loadJob(job.id)) ?? job
    return page(job, flash)
  }

  if (action === "publish") {
    const picks = form.getAll("pick").map((v) => Number(v)).filter((n) => job.drafts[n])
    const before = job.previews.map((p) => p.pathname).join("|")
    // Measure any picked image saved before sizes were recorded, so the 4K check covers it.
    for (const n of picks) {
      const d = job.drafts[n]
      if (d.width && d.height) continue
      const stored = await readStored(job, d.pathname)
      if (stored) Object.assign(d, await measureImage(stored.bytes))
    }
    job.previews = picks.map((n) => job.drafts[n])
    if (!isPaid(job)) {
      const amountBefore = job.amount
      job.amount = cents(form.get("amount"))
      const imagesChanged = job.previews.map((p) => p.pathname).join("|") !== before
      // New or different images need a fresh approval before checkout.
      if (imagesChanged) job.approvedAt = undefined
      // An open checkout for the old price or images can't be paid any more.
      if (imagesChanged || job.amount !== amountBefore) {
        await expireSession(job.checkoutSessionId)
        job.checkoutSessionId = undefined
      }
    }
    job.price = job.amount ? formatNzd(job.amount) : undefined
    const paymentUrl = String(form.get("paymentUrl") || "").trim()
    job.paymentUrl = /^https:\/\//.test(paymentUrl) ? paymentUrl : undefined
    job.message = String(form.get("message") || "").slice(0, 2000)
    setStatus(job, "preview-sent")
    await saveJob(job)
    let flash = `${job.previews.length} preview(s) published${job.amount ? ` at ${formatNzd(job.amount)}` : ", with no price set (the client can't pay until you set one)"}.`
    const small = job.previews.filter((p) => belowFourK(p))
    if (small.length) flash += ` ${small.length} of them will get a 4K file made once the client pays (about US$0.11 each).`
    if (form.get("notify") === "1" && job.previews.length > 0) {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = firstName(job.client.name)
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: "Your render previews are ready",
        text: `Hi ${first},\n\nYour previews are ready: ${link}\n\nLeave a comment on any image you'd like changed. When you're happy, approve them on that page and pay to unlock the full-resolution files.\n\nKaran\nScalr`,
        html: brandEmail({
          label: "Render previews",
          title: "Your previews are ready",
          preheader: "Comment on anything you'd like changed, then approve to unlock the full files.",
          paragraphs: [
            `Hi ${esc(first)},`,
            "Your watermarked previews are ready to look at.",
            "Leave a comment on any image you'd like changed. When you're happy, approve them on that page and pay to unlock the full-resolution files.",
          ],
          cta: { href: link, label: "View your renders" },
          signoff: true,
        }),
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
    }
    return page(job, flash)
  }

  if (action === "deposit") {
    if (isPaid(job) || job.deposit?.paidAt) return page(job, "The deposit is already paid.")
    const total = cents(form.get("total"))
    const deposit = cents(form.get("deposit"))
    if (!total || !deposit || deposit >= total) return page(job, "Enter the total price and a deposit smaller than it.")
    if (job.deposit?.checkoutSessionId && job.deposit.amount !== deposit) await expireSession(job.deposit.checkoutSessionId)
    if (job.amount !== total && job.checkoutSessionId) {
      await expireSession(job.checkoutSessionId)
      job.checkoutSessionId = undefined
    }
    job.amount = total
    job.price = formatNzd(total)
    job.deposit = job.deposit && job.deposit.amount === deposit ? job.deposit : { amount: deposit, requestedAt: new Date().toISOString() }
    await saveJob(job)
    let flash = `Deposit of ${formatNzd(deposit)} requested on a total of ${formatNzd(total)}.`
    if (form.get("notify") === "1") {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = firstName(job.client.name)
      const amount = formatNzd(deposit)
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: `Your ${amount} deposit to start your renders`,
        text: `Hi ${first},\n\nThanks for sending your plans. I've been through them and I'm ready to start. The total for your ${packLabel[job.pack]} is ${formatNzd(total)}, with a ${amount} deposit to start and the balance due when you approve the previews.\n\nPay the deposit here: ${link}\n\nKaran\nScalr`,
        html: brandEmail({
          label: "Deposit",
          title: "Ready to start on your renders",
          preheader: `Pay the ${amount} deposit and I'll get started.`,
          paragraphs: [
            `Hi ${esc(first)},`,
            "Thanks for sending your plans. I've been through them and I'm ready to start.",
            `The total for your ${esc(packLabel[job.pack])} is ${esc(formatNzd(total))}. Pay the ${esc(amount)} deposit and I'll get started. The balance is due when you approve the previews.`,
          ],
          facts: [
            ["Total", formatNzd(total)],
            ["Deposit now", amount],
            ["Balance", `${formatNzd(total - deposit)} on approval`],
          ],
          cta: { href: link, label: `Pay ${amount} deposit` },
          signoff: true,
        }),
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
    }
    return page(job, flash)
  }

  if (action === "reply") {
    const text = String(form.get("text") || "").trim().slice(0, RENDER_COMMENT_MAX)
    if (!text) return page(job, "Write a reply first.")
    const image = String(form.get("image") || "")
    ;(job.comments ??= []).push({
      id: newCommentId(),
      at: new Date().toISOString(),
      from: "scalr",
      image: job.previews.some((p) => p.pathname === image) ? image : "",
      text,
    })
    await saveJob(job)
    let flash = "Reply posted."
    if (form.get("notify") === "1") {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = firstName(job.client.name)
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: "I replied to your comments",
        text: `Hi ${first},\n\nI've replied to your comments on your renders: ${link}\n\nKaran\nScalr`,
        html: brandEmail({
          label: "Your renders",
          title: "I replied to your comments",
          paragraphs: [`Hi ${esc(first)},`, "I've replied to your comments on your renders."],
          quote: text,
          cta: { href: link, label: "Open your review page" },
          signoff: true,
        }),
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
    }
    return page(job, flash)
  }

  if (action === "attach") {
    const prefix = renderFinalsPrefix(job.id)
    const paths = form.getAll("pathname").map(String)
    const names = form.getAll("name").map(String)
    let added = 0
    for (let i = 0; i < Math.min(paths.length, 20); i++) {
      const pathname = paths[i]
      if (!pathname.startsWith(prefix) || pathname.includes("..") || job.drafts.some((d) => d.pathname === pathname)) continue
      const file = await uploadedFile(pathname)
      if (!file || !/^image\/(png|jpeg|webp|tiff)$/.test(file.contentType)) continue
      const label = (names[i] || "").replace(/\.[a-z0-9]+$/i, "").replace(/[^\p{L}\p{N} ,.'()&-]/gu, " ").trim().slice(0, 80)
      const stored = await readStored(job, pathname)
      const size = stored ? await measureImage(stored.bytes) : {}
      job.drafts.push({ pathname, label: label || "Your render", ...size })
      added++
    }
    if (added) await saveJob(job)
    return page(job, `${added} render(s) added. Tick them under Drafts to publish them. Any below 4K get their 4K file made after the client pays.`)
  }

  if (action === "make-4k") {
    if (!isPaid(job)) return page(job, "4K files are only made once the job is paid.")
    const before = job.previews.filter((p) => p.fourK).length
    const handed = await finishPaidJob(job.id)
    job = (await loadJob(job.id)) ?? job
    const made = job.previews.filter((p) => p.fourK).length - before
    const problems = [...(handed?.errors ?? [])]
    return page(
      job,
      `${made} 4K file(s) made.${handed ? ` ${handed.delivered} image(s) copied to Drive.` : ""}${problems.length ? ` Problems: ${problems.join(" | ")}` : ""}`
    )
  }

  if (action === "drive") {
    if (!isPaid(job)) return page(job, "Files go to Drive once the job is paid.")
    if (!driveConfigured()) return page(job, "Google Drive isn't connected yet.")
    const r = await finishPaidJob(job.id)
    job = (await loadJob(job.id)) ?? job
    if (!r) return page(job, job.previews.every((p) => p.fourK) ? "Nothing to copy, or a copy is already running." : "The 4K files need to be made first.")
    return page(job, `${r.delivered} image(s) copied to Drive, ${r.removed} file(s) cleared from Vercel.${r.errors.length ? ` Problems: ${r.errors.join(" | ")}` : ""}`)
  }

  if (action === "status") {
    const s = String(form.get("status"))
    if (s === "paid" || s === "delivered") {
      job.status = s
      if (!job.paidAt) {
        job.paidAt = new Date().toISOString()
        job.paidVia = "manual"
        // Paid outside Stripe with no deposit before it: this is the order's first payment.
        if (!job.deposit?.paidAt) after(() => sendPurchase(job))
      }
      await saveJob(job)
      if (needsFourK(job) || needsHandover(job)) after(() => finishPaidJobQuietly(job.id))
    }
    return page(job, `Marked ${job.status}.${needsFourK(job) ? " The 4K files are being made now." : ""}`)
  }
  return page(job)
}
