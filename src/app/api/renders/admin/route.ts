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

function commentsSection(job: RenderJob, q: (extra: string) => string) {
  const label = (pathname: string) => {
    const i = job.previews.findIndex((p) => p.pathname === pathname)
    return i >= 0 ? `Image ${i + 1}: ${job.previews[i].label}` : "General"
  }
  const list = (job.comments ?? [])
    .map(
      (c) =>
        `<li class="c ${c.from}"><span class="muted">${c.from === "client" ? esc(job.client.name) : "You"} · ${esc(label(c.image))} · ${esc(when(c.at))}</span><p>${esc(c.text).replace(/\n/g, "<br>")}</p></li>`
    )
    .join("")
  const options = [`<option value="">General</option>`, ...job.previews.map((p, i) => `<option value="${esc(p.pathname)}">Image ${i + 1}: ${esc(p.label)}</option>`)].join("")
  return `<section><strong>Client comments</strong>${job.approvedAt ? ` <span class="tag">Approved ${esc(when(job.approvedAt))}</span>` : ""}
<ul class="thread">${list || `<li class="muted">No comments yet.</li>`}</ul>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="reply">
<label>Reply about</label><select name="image">${options}</select>
<label>Your reply</label><textarea name="text" rows="3" maxlength="${RENDER_COMMENT_MAX}" required></textarea>
<label><input type="checkbox" name="notify" value="1" checked> Email the client that you replied</label>
<button>Post reply</button></form></section>`
}

function jobList(jobs: RenderJob[]) {
  const rows = jobs
    .map(
      (j) =>
        `<tr><td><a href="/api/renders/admin?job=${esc(j.id)}">${esc(j.client.business || j.client.name)}</a></td><td>${esc(j.status)}${j.paidAt ? ` (paid${j.paidVia === "stripe" ? " by Stripe" : ""})` : ""}${unanswered(j) ? " · new comment" : ""}</td><td>${esc(packLabel[j.pack])}</td><td>${esc(j.createdAt.slice(0, 10))}</td></tr>`
    )
    .join("")
  return html(`<!doctype html><html><head>${HEAD}<title>Render jobs</title>
<style>body{font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#111212;background:#f5f5f5;margin:0;padding:24px;max-width:1100px}table{width:100%;background:#fff;border-radius:16px;border-collapse:collapse}td,th{padding:10px 14px;text-align:left;border-bottom:1px solid #eee}a{color:#111212}</style></head><body>
<h1>Render jobs</h1>${rows ? `<table><tr><th>Client</th><th>Status</th><th>Pack</th><th>Received</th></tr>${rows}</table>` : "<p>No jobs yet.</p>"}</body></html>`)
}

function page(job: RenderJob, flash = "") {
  const q = (extra: string) => `/api/renders/admin?job=${job.id}${extra}`
  const img = (i: number) => `/api/renders/file?job=${job.id}&d=${i}`
  const previewUrl = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
  return html(`<!doctype html><html><head>${HEAD}<title>Render job ${esc(job.id)}</title>
<style>body{font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#111212;background:#f5f5f5;margin:0;padding:24px;max-width:1100px}
h1{font-size:24px;margin:0 0 4px}section{background:#fff;border-radius:16px;padding:20px;margin:16px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}figure{margin:0}img{width:100%;border-radius:12px;display:block}
label{display:block;margin:8px 0 4px;font-weight:600}input[type=text],textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d9d9d9;border-radius:10px;font:inherit}
button{background:#111212;color:#fff;border:0;border-radius:12px;padding:12px 18px;font:600 14px ui-monospace,monospace;text-transform:uppercase;cursor:pointer;margin-top:12px}
.muted{color:#636363}.flash{background:#fdebb4;border-radius:12px;padding:12px}
select{padding:10px;border:1px solid #d9d9d9;border-radius:10px;font:inherit;max-width:100%}
.thread{list-style:none;padding:0;margin:12px 0;display:grid;gap:8px}.c{border-radius:12px;padding:10px 14px;background:#f5f5f5}.c.scalr{background:#e8edf6}.c p{margin:4px 0 0}
.tag{background:#d6f5dd;border-radius:999px;padding:2px 10px;font-size:13px}.btn{display:inline-block;background:#111212;color:#fff;border-radius:12px;padding:12px 18px;font:600 14px ui-monospace,monospace;text-transform:uppercase;text-decoration:none;margin-top:12px}</style></head><body>
<p><a href="/api/renders/admin">All jobs</a></p>
<h1>${esc(job.client.business || job.client.name)}</h1>
<p class="muted">${esc(job.id)} · ${esc(job.status)}${job.approvedAt ? " · approved" : ""}${job.paidAt ? ` · paid ${esc(job.paidAt.slice(0, 10))}${job.paidVia === "stripe" ? ` by Stripe${job.payment?.livemode === false ? " (TEST)" : ""}, ${esc(formatNzd(job.payment?.amount ?? 0))}` : " (marked by you)"}` : ""} · ${esc(packLabel[job.pack])} · ${esc(job.client.email)}</p>
<p class="muted">Payments: ${stripeConfigured() ? `Stripe Checkout${stripeTestMode() ? " in TEST mode" : ""}` : "Stripe isn't set up (STRIPE_SECRET_KEY), so the fallback link below is used"}</p>
${flash ? `<p class="flash">${esc(flash)}</p>` : ""}
<section><strong>Client notes</strong><p>${esc(job.notes || "(none)")}</p><strong>Came from</strong><p>${esc(sourceLine(job.source))}</p><strong>Files</strong><ul>${job.files.map((f) => `<li>${esc(f.name)}</li>`).join("")}</ul></section>
<section><strong>Make AI drafts</strong>${geminiConfigured() ? "" : `<p class="flash">GEMINI_API_KEY isn't set yet, so drafting is off.</p>`}
<form method="post" action="${q("")}"><input type="hidden" name="action" value="draft">
<label>Views, one per line</label><textarea name="views" rows="3">${esc(DEFAULT_VIEWS.join("\n"))}</textarea>
<label>Extra direction (optional)</label><input type="text" name="note" placeholder="e.g. dusk light, darker cladding">
<button>Make drafts</button></form></section>
<section><strong>Your own renders</strong><p class="muted">Made the finals yourself (e.g. in AI Studio)? Upload the full-resolution files and they appear below as drafts you can publish. Clients download exactly what you upload.</p>
<a class="btn" href="${esc(`${rendersRoute}/studio/${job.id}`)}">Upload renders</a></section>
<section><strong>Drafts</strong> <span class="muted">(${job.drafts.length})</span>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="publish"><div class="grid">
${job.drafts.map((d, i) => `<figure><img src="${img(i)}" alt="Draft ${i + 1}"><label><input type="checkbox" name="pick" value="${i}" ${job.previews.some((p) => p.pathname === d.pathname) ? "checked" : ""}> Use draft ${i + 1}: ${esc(d.label)}</label></figure>`).join("") || `<p class="muted">No drafts yet.</p>`}
</div>
<label>Price in NZD (what Stripe charges, no GST)</label><input type="text" name="amount" inputmode="decimal" value="${esc(String((job.amount ?? packAmount[job.pack] ?? 0) / 100 || ""))}" placeholder="1190">
<label>Fallback payment link <span class="muted">(only used when Stripe isn't set up)</span></label><input type="text" name="paymentUrl" value="${esc(job.paymentUrl || process.env.RENDERS_DEFAULT_PAYMENT_URL || "")}" placeholder="https://buy.stripe.com/...">
<label>Message to the client</label><textarea name="message" rows="3">${esc(job.message || "Here are your previews. Tell me what you'd like changed, or pay below to unlock the full-resolution files.")}</textarea>
<label><input type="checkbox" name="notify" value="1" checked> Email the client their preview link</label>
<button>Publish previews</button></form>
<p class="muted">Client preview link: <a href="${esc(previewUrl)}">${esc(previewUrl)}</a></p></section>
${commentsSection(job, q)}
<section><form method="post" action="${q("")}"><input type="hidden" name="action" value="status"><strong>Mark job</strong> <span class="muted">(Paid is for payments made outside Stripe)</span><br>
<button name="status" value="paid">Paid</button> <button name="status" value="delivered">Delivered</button></form></section>
</body></html>`)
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
    const dollars = Number(String(form.get("amount") || "").replace(/[$,\s]/g, ""))
    if (!isPaid(job)) {
      const amountBefore = job.amount
      job.amount = Number.isFinite(dollars) && dollars >= 1 && dollars <= 100000 ? Math.round(dollars * 100) : undefined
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
        html: `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><p>Hi ${esc(first)},</p><p>Your previews are ready: <a href="${esc(link)}">view your renders</a>.</p><p>Leave a comment on any image you'd like changed. When you're happy, approve them on that page and pay to unlock the full-resolution files.</p><p>Karan<br/>Scalr</p></div>`,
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
        html: `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><p>Hi ${esc(first)},</p><p>I've replied to your comments on your renders: <a href="${esc(link)}">open your review page</a>.</p><p>Karan<br/>Scalr</p></div>`,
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
