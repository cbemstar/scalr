/**
 * Karan's review pages for render jobs (plain HTML, no framework UI).
 *
 *   GET  /api/renders/admin?token=<RENDER_ADMIN_TOKEN>   signs in: stores the token in an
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
 *
 * Nothing goes to the client except through "publish". The token is the only gate, so keep it
 * long and private.
 */
import { NextResponse } from "next/server"

import { rendersPreviewHref, rendersRoute } from "@/content/v4/renders"
import { expireSession, stripeConfigured, stripeTestMode } from "@/lib/v4/render-stripe"
import { DEFAULT_VIEWS, makeDrafts } from "@/lib/v4/render-drafts"
import {
  ADMIN_COOKIE,
  balanceDue,
  adminToken,
  cookieFrom,
  esc,
  firstName,
  formatNzd,
  geminiConfigured,
  isPaid,
  newCommentId,
  packAmount,
  RENDER_COMMENT_MAX,
  renderFinalsPrefix,
  uploadedFile,
  listJobs,
  loadJob,
  packLabel,
  setStatus,
  sourceLine,
  safeEqual,
  saveJob,
  sendEmail,
  siteOrigin,
  type RenderJob,
} from "@/lib/v4/renders"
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
</style>`

function shell(title: string, body: string, back = false) {
  return `<!doctype html><html lang="en"><head>${HEAD}<title>${esc(title)}</title>${STYLE}</head><body><div class="wrap">
<header class="top"><a class="brand" href="/api/renders/admin">Scalr<small>Renders admin</small></a>${back ? `<a class="btn ghost" href="/api/renders/admin">All jobs</a>` : ""}</header>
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
  return `<section class="card"><p class="label"><span class="step">5</span>Client comments ${job.approvedAt ? `<span class="pill done">Approved ${esc(when(job.approvedAt))}</span>` : ""}${unanswered(job) ? `<span class="pill alert">Needs a reply</span>` : ""}</p>
<ul class="thread">${list || `<li class="muted">No comments yet.</li>`}</ul>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="reply">
<div class="row"><div><label>Reply about</label><select name="image">${options}</select></div><div></div></div>
<label>Your reply</label><textarea name="text" rows="3" maxlength="${RENDER_COMMENT_MAX}" required></textarea>
<label class="check"><input type="checkbox" name="notify" value="1" checked> Email the client that you replied</label>
<button>Post reply</button></form></section>`
}

function jobList(jobs: RenderJob[]) {
  const due = jobs.filter((j) => unanswered(j) || j.status === "received" || j.status === "in-review").length
  const rows = jobs
    .map((j) => {
      const money = j.paidAt
        ? `<span class="pill done">Paid${j.payment?.livemode === false ? " · test" : ""}</span>`
        : j.deposit?.paidAt
          ? `<span class="pill done">Deposit paid</span>`
          : j.deposit
            ? `<span class="pill wait">Deposit asked</span>`
            : j.amount
              ? `<span class="money">${esc(formatNzd(j.amount))}</span>`
              : `<span class="muted">No price</span>`
      return `<tr><td><a href="/api/renders/admin?job=${esc(j.id)}">${esc(j.client.business || j.client.name)}</a><div class="muted small">${esc(j.client.email)}</div></td><td>${pill(j)}${unanswered(j) ? ` <span class="pill alert">Comment</span>` : ""}</td><td>${esc(packLabel[j.pack])}</td><td>${money}</td><td class="muted">${esc(when(j.createdAt))}</td></tr>`
    })
    .join("")
  return html(
    shell(
      "Render jobs",
      `<p class="label">[ Render jobs ]</p><h1>${jobs.length} job${jobs.length === 1 ? "" : "s"}</h1>
<p class="meta">${due ? `${due} need${due === 1 ? "s" : ""} you` : "Nothing waiting on you"} · Payments: ${stripeConfigured() ? `Stripe${stripeTestMode() ? ` <span class="pill test">Test mode</span>` : ` <span class="pill done">Live</span>`}` : "Stripe not set up"}</p>
<section class="card">${rows ? `<table><tr><th>Client</th><th>Status</th><th>Pack</th><th>Money</th><th>Received</th></tr>${rows}</table>` : `<p class="muted">No jobs yet.</p>`}</section>`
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
      ? `<section class="card"><p class="label"><span class="step">2</span>Deposit</p><h2>${esc(formatNzd(d.amount))} deposit paid</h2><p class="muted">${esc(when(d.paidAt))}${d.livemode === false ? " · Stripe test payment" : ""}. The client pays the balance of ${esc(formatNzd(balanceDue(job) ?? 0))} when they approve.</p></section>`
      : `<section class="card"><p class="label"><span class="step">2</span>Deposit ${d ? `<span class="pill wait">Asked ${esc(when(d.requestedAt))}</span>` : ""}</p>
<h2>${d ? `Waiting on a ${esc(formatNzd(d.amount))} deposit` : "Ask for a deposit before you start"}</h2>
<p class="muted">Your terms: Builder plan and Developer campaign take 50% up front. Single home pays everything on approval, so you can skip this step.</p>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="deposit">
<div class="row"><div><label>Total price, NZD</label><input type="text" name="total" inputmode="decimal" value="${esc(dollarsField(total))}" placeholder="2490"></div>
<div><label>Deposit, NZD</label><input type="text" name="deposit" inputmode="decimal" value="${esc(dollarsField(d?.amount ?? (total ? Math.round(total / 2) : undefined)))}" placeholder="1245"></div></div>
<label class="check"><input type="checkbox" name="notify" value="1" checked> Email the client a link to pay the deposit</label>
<button>${d ? "Update the deposit" : "Ask for the deposit"}</button></form></section>`

  const body = `<p class="label">[ ${esc(packLabel[job.pack])} ]</p>
<h1>${esc(job.client.business || job.client.name)}</h1>
<p class="meta">${pill(job)} ${payState} ${unanswered(job) ? `<span class="pill alert">Needs a reply</span>` : ""} <span>${esc(job.id)}</span></p>
<p class="meta small">Payments: ${stripeConfigured() ? `Stripe Checkout${stripeTestMode() ? ` <span class="pill test">Test mode</span>` : ` <span class="pill done">Live</span>`}` : "Stripe isn't set up (STRIPE_SECRET_KEY), so the fallback link below is used"}</p>
${flash ? `<p class="flash">${esc(flash)}</p>` : ""}
<section class="card"><p class="label"><span class="step">1</span>Brief</p>
<dl class="facts"><dt>Client</dt><dd>${esc(job.client.name)}${job.client.business ? `, ${esc(job.client.business)}` : ""}<br><a href="mailto:${esc(job.client.email)}">${esc(job.client.email)}</a></dd>
<dt>Notes</dt><dd>${esc(job.notes || "(none)").replace(/\n/g, "<br>")}</dd>
<dt>Files</dt><dd>${job.files.map((f) => esc(f.name)).join("<br>")}</dd>
<dt>Came from</dt><dd>${esc(sourceLine(job.source))}</dd>
<dt>Terms</dt><dd>${job.termsAcceptedAt ? `Agreed ${esc(when(job.termsAcceptedAt))} (version ${esc(job.termsVersion || "")}), buying for a business` : `<span class="muted">Ordered before the terms tick box</span>`}</dd>
<dt>Received</dt><dd>${esc(when(job.createdAt))}</dd></dl></section>
${depositCard}
<div class="cols"><section class="card"><p class="label"><span class="step">3</span>Make AI drafts</p>${geminiConfigured() ? "" : `<p class="flash">GEMINI_API_KEY isn't set yet, so drafting is off.</p>`}
<form method="post" action="${q("")}"><input type="hidden" name="action" value="draft">
<label>Views, one per line</label><textarea name="views" rows="3">${esc(DEFAULT_VIEWS.join("\n"))}</textarea>
<label>Extra direction (optional)</label><input type="text" name="note" placeholder="e.g. dusk light, darker cladding">
<button>Make drafts</button></form></section>
<section class="card"><p class="label"><span class="step">3</span>Or upload your own</p><h2>Made the finals yourself?</h2><p class="muted">Upload full-resolution files from AI Studio or anywhere else. They appear below as drafts you can publish, and clients download exactly what you upload.</p>
<a class="btn" href="${esc(`${rendersRoute}/studio/${job.id}`)}">Upload renders</a></section></div>
<section class="card"><p class="label"><span class="step">4</span>Pick and publish previews <span class="muted">(${job.drafts.length} draft${job.drafts.length === 1 ? "" : "s"})</span></p>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="publish"><div class="grid">
${job.drafts.map((dr, i) => `<figure><img src="${img(i)}" alt="Draft ${i + 1}"><label class="check"><input type="checkbox" name="pick" value="${i}" ${job.previews.some((p) => p.pathname === dr.pathname) ? "checked" : ""}> ${i + 1}. ${esc(dr.label)}</label></figure>`).join("") || `<p class="muted">No drafts yet.</p>`}
</div>
<div class="row"><div><label>Total price, NZD <span class="muted small">(no GST)</span></label><input type="text" name="amount" inputmode="decimal" value="${esc(dollarsField(total))}" placeholder="1190">
${d?.paidAt ? `<p class="muted small">The client pays this less their ${esc(formatNzd(d.amount))} deposit.</p>` : ""}</div>
<div><label>Fallback payment link <span class="muted small">(only if Stripe isn't set up)</span></label><input type="text" name="paymentUrl" value="${esc(job.paymentUrl || process.env.RENDERS_DEFAULT_PAYMENT_URL || "")}" placeholder="https://buy.stripe.com/..."></div></div>
<label>Message to the client</label><textarea name="message" rows="3">${esc(job.message || "Here are your previews. Tell me what you'd like changed, or approve them to unlock the full-resolution files.")}</textarea>
<label class="check"><input type="checkbox" name="notify" value="1" checked> Email the client their preview link</label>
<button>Publish previews</button></form>
<p class="muted small">Client's review page: <a class="link" href="${esc(previewUrl)}">${esc(previewUrl)}</a></p></section>
${commentsSection(job, q)}
<section class="card"><p class="label"><span class="step">6</span>Finish</p><p class="muted">Use Paid only for money that came in outside Stripe, such as a bank transfer.</p>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="status"><button name="status" value="paid" class="ghost">Mark paid</button> <button name="status" value="delivered">Mark delivered</button></form></section>`
  return html(shell(`Render job ${job.id}`, body, true))
}

const signedIn = (request: Request) => Boolean(adminToken()) && safeEqual(cookieFrom(request, ADMIN_COOKIE), adminToken())

export async function GET(request: Request) {
  const url = new URL(request.url)
  const token = url.searchParams.get("token")
  if (token !== null) {
    // Sign in: swap the token in the URL for a cookie, then drop it from the address bar.
    if (!adminToken() || !safeEqual(token, adminToken())) return deny()
    url.searchParams.delete("token")
    const res = NextResponse.redirect(url, { status: 303 })
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "lax",
      path: "/api/renders",
      maxAge: 60 * 60 * 24 * 30,
    })
    res.headers.set("Referrer-Policy", "no-referrer")
    return res
  }
  if (!signedIn(request)) return deny()
  const id = url.searchParams.get("job")
  if (!id) return jobList(await listJobs())
  const job = await loadJob(id)
  return job ? page(job) : deny()
}

export async function POST(request: Request) {
  if (!signedIn(request)) return deny()
  const found = await loadJob(new URL(request.url).searchParams.get("job") || "")
  if (!found) return deny()
  const a = { job: found }
  const form = await request.formData()
  const action = String(form.get("action") || "")
  let job = a.job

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
      if (!file || !/^image\/(png|jpeg|webp)$/.test(file.contentType)) continue
      const label = (names[i] || "").replace(/\.[a-z0-9]+$/i, "").replace(/[^\p{L}\p{N} ,.'()&-]/gu, " ").trim().slice(0, 80)
      job.drafts.push({ pathname, label: label || "Your render" })
      added++
    }
    if (added) await saveJob(job)
    return page(job, `${added} render(s) added. Tick them under Drafts to publish them.`)
  }

  if (action === "status") {
    const s = String(form.get("status"))
    if (s === "paid" || s === "delivered") {
      job.status = s
      if (!job.paidAt) {
        job.paidAt = new Date().toISOString()
        job.paidVia = "manual"
      }
      await saveJob(job)
    }
    return page(job, `Marked ${job.status}.`)
  }
  return page(job)
}
