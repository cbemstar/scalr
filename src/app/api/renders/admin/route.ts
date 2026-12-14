/**
 * Karan's review page for one render job (plain HTML, no framework UI).
 *
 *   GET  /api/renders/admin?job=<id>&token=<RENDER_ADMIN_TOKEN>
 *   POST same URL, form actions:
 *     draft   — make AI drafts (one per line of "views"), optional extra note
 *     publish — pick drafts for the client's watermarked preview, set price, payment link and
 *               a message, then email the client their private preview link
 *     status  — mark the job paid or delivered
 *
 * Nothing goes to the client except through "publish". The token is the only gate, so keep it
 * long and private.
 */
import { NextResponse } from "next/server"

import { rendersPreviewHref } from "@/content/v4/renders"
import { DEFAULT_VIEWS, makeDrafts } from "@/lib/v4/render-drafts"
import {
  adminToken,
  esc,
  geminiConfigured,
  loadJob,
  packLabel,
  sourceLine,
  safeEqual,
  saveJob,
  sendEmail,
  siteOrigin,
  type RenderJob,
} from "@/lib/v4/renders"

export const maxDuration = 300

const deny = () => NextResponse.json({ error: "Not found" }, { status: 404 })

function page(job: RenderJob, token: string, flash = "") {
  const q = (extra: string) => `/api/renders/admin?job=${job.id}&token=${encodeURIComponent(token)}${extra}`
  const img = (i: number) => `/api/renders/file?job=${job.id}&d=${i}&token=${encodeURIComponent(token)}`
  const previewUrl = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
  const html = `<!doctype html><html><head><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Render job ${esc(job.id)}</title>
<style>body{font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#111212;background:#f5f5f5;margin:0;padding:24px;max-width:1100px}
h1{font-size:24px;margin:0 0 4px}section{background:#fff;border-radius:16px;padding:20px;margin:16px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}figure{margin:0}img{width:100%;border-radius:12px;display:block}
label{display:block;margin:8px 0 4px;font-weight:600}input[type=text],textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d9d9d9;border-radius:10px;font:inherit}
button{background:#111212;color:#fff;border:0;border-radius:12px;padding:12px 18px;font:600 14px ui-monospace,monospace;text-transform:uppercase;cursor:pointer;margin-top:12px}
.muted{color:#636363}.flash{background:#fdebb4;border-radius:12px;padding:12px}</style></head><body>
<h1>${esc(job.client.business || job.client.name)}</h1>
<p class="muted">${esc(job.id)} · ${esc(job.status)} · ${esc(packLabel[job.pack])} · ${esc(job.client.email)}</p>
${flash ? `<p class="flash">${esc(flash)}</p>` : ""}
<section><strong>Client notes</strong><p>${esc(job.notes || "(none)")}</p><strong>Came from</strong><p>${esc(sourceLine(job.source))}</p><strong>Files</strong><ul>${job.files.map((f) => `<li>${esc(f.name)}</li>`).join("")}</ul></section>
<section><strong>Make AI drafts</strong>${geminiConfigured() ? "" : `<p class="flash">GEMINI_API_KEY isn't set yet, so drafting is off.</p>`}
<form method="post" action="${q("")}"><input type="hidden" name="action" value="draft">
<label>Views, one per line</label><textarea name="views" rows="3">${esc(DEFAULT_VIEWS.join("\n"))}</textarea>
<label>Extra direction (optional)</label><input type="text" name="note" placeholder="e.g. dusk light, darker cladding">
<button>Make drafts</button></form></section>
<section><strong>Drafts</strong> <span class="muted">(${job.drafts.length})</span>
<form method="post" action="${q("")}"><input type="hidden" name="action" value="publish"><div class="grid">
${job.drafts.map((d, i) => `<figure><img src="${img(i)}" alt="Draft ${i + 1}"><label><input type="checkbox" name="pick" value="${i}" ${job.previews.some((p) => p.pathname === d.pathname) ? "checked" : ""}> Use draft ${i + 1}: ${esc(d.label)}</label></figure>`).join("") || `<p class="muted">No drafts yet.</p>`}
</div>
<label>Price shown to the client</label><input type="text" name="price" value="${esc(job.price || packLabel[job.pack])}">
<label>Payment link (Stripe Payment Link for this job)</label><input type="text" name="paymentUrl" value="${esc(job.paymentUrl || process.env.RENDERS_DEFAULT_PAYMENT_URL || "")}" placeholder="https://buy.stripe.com/...">
<label>Message to the client</label><textarea name="message" rows="3">${esc(job.message || "Here are your previews. Tell me what you'd like changed, or pay below to unlock the full-resolution files.")}</textarea>
<label><input type="checkbox" name="notify" value="1" checked> Email the client their preview link</label>
<button>Publish previews</button></form>
<p class="muted">Client preview link: <a href="${esc(previewUrl)}">${esc(previewUrl)}</a></p></section>
<section><form method="post" action="${q("")}"><input type="hidden" name="action" value="status"><strong>Mark job</strong><br>
<button name="status" value="paid">Paid</button> <button name="status" value="delivered">Delivered</button></form></section>
</body></html>`
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } })
}

async function auth(request: Request) {
  const url = new URL(request.url)
  const token = url.searchParams.get("token") || ""
  if (!adminToken() || !safeEqual(token, adminToken())) return null
  const job = await loadJob(url.searchParams.get("job") || "")
  return job ? { job, token } : null
}

export async function GET(request: Request) {
  const a = await auth(request)
  return a ? page(a.job, a.token) : deny()
}

export async function POST(request: Request) {
  const a = await auth(request)
  if (!a) return deny()
  const form = await request.formData()
  const action = String(form.get("action") || "")
  let job = a.job

  if (action === "draft") {
    const views = String(form.get("views") || "")
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 6)
    const r = await makeDrafts(job.id, views.length ? views : DEFAULT_VIEWS, String(form.get("note") || "").slice(0, 1000))
    job = (await loadJob(job.id)) ?? job
    return page(job, a.token, `${r.made} draft(s) made.${r.errors.length ? ` Problems: ${r.errors.join(" | ")}` : ""}`)
  }

  if (action === "publish") {
    const picks = form.getAll("pick").map((v) => Number(v)).filter((n) => job.drafts[n])
    job.previews = picks.map((n) => job.drafts[n])
    job.price = String(form.get("price") || "").slice(0, 80)
    const paymentUrl = String(form.get("paymentUrl") || "").trim()
    job.paymentUrl = /^https:\/\//.test(paymentUrl) ? paymentUrl : undefined
    job.message = String(form.get("message") || "").slice(0, 2000)
    job.status = "preview-sent"
    await saveJob(job)
    let flash = `${job.previews.length} preview(s) published.`
    if (form.get("notify") === "1" && job.previews.length > 0) {
      const link = `${siteOrigin()}${rendersPreviewHref(job.id, job.key)}`
      const first = job.client.name.split(" ")[0]
      const sent = await sendEmail({
        to: job.client.email,
        replyTo: process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz",
        subject: "Your render previews are ready",
        text: `Hi ${first},\n\nYour previews are ready: ${link}\n\nHave a look and reply with any changes. When you're happy, pay on that page and the full-resolution files unlock.\n\nKaran\nScalr`,
        html: `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><p>Hi ${esc(first)},</p><p>Your previews are ready: <a href="${esc(link)}">view your renders</a>.</p><p>Have a look and reply with any changes. When you're happy, pay on that page and the full-resolution files unlock.</p><p>Karan<br/>Scalr</p></div>`,
      })
      flash += sent ? " Client emailed." : " Email NOT sent (check RESEND_API_KEY)."
    }
    return page(job, a.token, flash)
  }

  if (action === "status") {
    const s = String(form.get("status"))
    if (s === "paid" || s === "delivered") {
      job.status = s
      await saveJob(job)
    }
    return page(job, a.token, `Marked ${job.status}.`)
  }
  return page(job, a.token)
}
