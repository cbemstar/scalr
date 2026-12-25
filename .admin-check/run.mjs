// The admin's browser checks, against made-up data. node run.mjs <repo> <out> <part>
// Parts run side by side, each with its own site and fake services: widths-a, widths-b, actions, states.
import { mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { ID } from "./seed.mjs"
const [, , REPO, OUT, PART] = process.argv
const { chromium, webkit } = createRequire(`${REPO}/package.json`)("playwright")
const BASE = "http://localhost:3000", FAKE = "http://127.0.0.1:4010"
mkdirSync(`${OUT}/shots`, { recursive: true })
const results = []
const ok = (name, pass, detail = "") => { results.push({ name, pass: Boolean(pass), detail: String(detail).slice(0, 600) }); console.log(pass ? "PASS" : "FAIL", name, pass ? "" : detail) }
const step = async (name, fn) => { try { await fn() } catch (e) { if (PART !== "states" || !name.startsWith("signed out /")) for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `${OUT}/shots/FAILED-${name.replace(/\W+/g, "-").slice(0, 40)}.jpg`, type: "jpeg", quality: 60 }).catch(() => {}); ok(name, false, e.message.split("\n").slice(0, 6).join(" ")) } }
const fake = async (p, body) => (await fetch(`${FAKE}${p}`, body ? { method: "POST", body: JSON.stringify(body) } : {})).json()
const job = (n) => fake(`/__blob?p=renders/jobs/${ID(n)}.json`), client = (n) => fake(`/__blob?p=clients/accounts/${ID(100 + n)}.json`)
const mails = async () => (await fake("/__log")).filter((l) => l.mail).map((l) => l.mail)
const browser = PART === "widths-safari" ? await webkit.launch() : await chromium.launch({ args: ["--font-render-hinting=none"] })
const problems = []
async function context(opts = {}, cached = false) {
  const ctx = await browser.newContext({ timezoneId: "Pacific/Auckland", locale: "en-NZ", ...opts })
  // Uploads go from the browser straight to storage, so send those to the fake too.
  await ctx.addInitScript(() => {
    const swap = (u) => { const x = new URL(String(u), location.href); return x.host === "vercel.com" || x.host.endsWith("blob.vercel-storage.com") ? [`http://localhost:4010${x.pathname}${x.search}`, x.host] : null }
    const open = XMLHttpRequest.prototype.open, send = window.fetch
    XMLHttpRequest.prototype.open = function (m, u, ...r) { const to = swap(u); open.call(this, m, to ? to[0] : u, ...r); if (to) this.setRequestHeader("x-real-host", to[1]) }
    window.fetch = async (u, o) => { const to = typeof u === "string" || u instanceof URL ? swap(u) : null; if (!to) return send(u, o); const h = new Headers(o?.headers); h.set("x-real-host", to[1]); const sent = o?.body instanceof ReadableStream ? await new Response(o.body).blob() : o?.body; return send(to[0], { ...o, duplex: undefined, body: sent, headers: h }) }
  })
  if (!cached) await ctx.route(/^https:/, (r) => r.abort())
  return ctx
}
const watch = (page) => { page.on("requestfailed", (r) => { if (/4010|api\//.test(r.url())) console.log("NET", r.method(), r.url().slice(0, 140), r.failure()?.errorText) }); page.on("response", (r) => { if (/4010|admin-upload/.test(r.url()) || r.status() >= 400) console.log("NET", r.status(), r.request().method(), r.url().slice(0, 140)) }); page.on("pageerror", (e) => problems.push(`${page.url()} ${e.message}`)); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) problems.push(`${page.url()} ${m.text()}`) }) }
async function signIn(ctx, to = "/admin") {
  const page = await ctx.newPage(); watch(page)
  await page.goto(BASE + to); await page.waitForURL(/sign-in/)
  await page.getByRole("button", { name: /sign-in link/ }).click(); await page.waitForURL(/state=/)
  const mail = (await mails()).filter((m) => /Sign in/.test(m.subject)).at(-1)
  const link = mail.text.match(/http\S+signin\S+/)[0]
  await page.goto(link.replace(/^https?:\/\/[^/]+/, BASE))
  return { page, mail }
}
const settle = (page) => page.waitForLoadState("networkidle").catch(() => {})

// Anything past the edges, any text cut off, and controls too small to tap.
const measure = (page) => page.evaluate(() => {
  const w = document.documentElement.clientWidth, out = []
  if (document.documentElement.scrollWidth > w + 1) out.push(`page is ${document.documentElement.scrollWidth}px wide`)
  const label = (e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(" ").slice(0, 2).join(".")} "${(e.textContent || "").trim().slice(0, 40)}"`
  const scroller = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (/(auto|scroll)/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth) return true; return false }
  for (const e of document.querySelectorAll("#admin-root *, main *")) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e)
    if (!r.width || !r.height || s.visibility === "hidden" || s.clipPath !== "none" || (r.width <= 1 && r.height <= 1) || e.closest(".sr-only, option")) continue
    if ((r.right > w + 1 || r.left < -1) && !scroller(e)) out.push(`past the edge: ${label(e)}`)
    if (e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(s.overflowX) && e.clientWidth > 1 && !["INPUT", "TEXTAREA"].includes(e.tagName)) out.push(`cut off: ${label(e)}`)
    if (e.matches("a.ad-btn, button, select, input:not([type=checkbox]):not([type=hidden]):not([type=file])") && r.height < 32) out.push(`small target ${Math.round(r.height)}px: ${label(e)}`)
  }
  for (const c of document.querySelectorAll("td, th, .ad-badge, .ad-btn, .ad-filter")) if (c.scrollWidth > c.clientWidth + 1 && c.clientWidth > 1 && !c.closest(".sr-only")) out.push(`text spills: ${label(c)}`)
  return [...new Set(out)].slice(0, 12)
})
const JOBS = [["job-long", 0], ["job-deposit", 1], ["job-publish", 3], ["job-paid", 4], ["job-delivered", 5]]
const PAGES = [["today", "/admin"], ["renders", "/admin/renders?view=all"], ["clients", "/admin/clients"], ["storage", "/admin/storage"],
  ...JOBS.flatMap(([n, i]) => (n === "job-long" ? ["images", "comments", "money", "files"] : [""]).map((t) => [t ? `${n}-${t}` : n, `/admin/renders/${ID(i)}${t ? `?tab=${t}` : ""}`])),
  ...["changes", "numbers", "checkup", "welcome", "details"].map((t) => [`client-long-${t}`, `/admin/clients/${ID(100)}?tab=${t}`]), ["client-new", `/admin/clients/${ID(102)}`]]

if (PART.startsWith("widths")) {
  const widths = PART === "widths-a" ? [320, 390, 768, 1280] : PART === "widths-safari" ? [375, 390, 820, 1440] : [360, 810, 1024, 1440, 1920]
  const ctx = await context({ deviceScaleFactor: 2 }); const { page } = await signIn(ctx)
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: w < 810 ? 844 : 900 })
    for (const [name, path] of PAGES) await step(`${name} at ${w}`, async () => {
      await page.goto(BASE + path); await settle(page)
      const bad = await measure(page); ok(`${name} at ${w}`, !bad.length, bad.join(" | "))
      if ([390, 768, 1440].includes(w)) await page.screenshot({ path: `${OUT}/shots/${name}-${w}.jpg`, type: "jpeg", quality: 72, fullPage: w !== 1440 || name.includes("job") })
    })
  }
}

if (PART === "actions") {
  const ctx = await context({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] })
  const { page, mail } = await signIn(ctx, `/admin/renders/${ID(3)}`)
  ok("sign-in returns to the job asked for", page.url().includes(ID(3)), page.url())
  ok("sign-in email title unchanged", mail.subject === "Sign in to Renders admin", mail.subject)
  const toast = (re) => page.locator(".ad-toast").filter({ hasText: re }).first().waitFor({ timeout: 20000 })
  const open = async (path) => { await page.goto(BASE + path); await settle(page) }
  const J = (n, t) => `/admin/renders/${ID(n)}?tab=${t}`, C = (n, t) => `/admin/clients/${ID(100 + n)}?tab=${t}`
  const press = (name) => page.getByRole("button", { name }).first().click()
  const yes = (name) => page.getByRole("alertdialog").getByRole("button", { name }).click()
  await step("publish previews", async () => {
    await open(J(3, "images")); await page.locator('input[name="pick"]').nth(0).check(); await page.locator('input[name="pick"]').nth(1).check()
    await page.fill("#amount", "1,250"); await press(/^Publish 2 previews and email/); await toast(/2 preview\(s\) published at \$1,250.*Client emailed/)
    const j = await job(3); ok("publish previews", j.previews.length === 2 && j.amount === 125000 && j.status === "preview-sent", JSON.stringify([j.previews.length, j.amount, j.status]))
    ok("publish emails the client once", (await mails()).filter((m) => m.subject === "Your render previews are ready").length === 1)
  })
  await step("reply", async () => { await open(J(0, "comments")); await page.fill("#text", "Dusk aerial tomorrow."); await press("Post reply"); await toast(/Reply posted. Client emailed/); const j = await job(0); ok("reply", j.comments.at(-1).from === "scalr" && j.comments.at(-1).text === "Dusk aerial tomorrow."); ok("reply box empties", (await page.inputValue("#text")) === "") })
  await step("deposit", async () => { await open(J(1, "money")); await page.locator('form:has(#total) button[type=submit]').click(); await toast(/Deposit of \$1,245 requested/); const j = await job(1); ok("deposit", j.deposit.amount === 124500 && j.amount === 249000) })
  await step("deposit larger than the total is refused", async () => { await open(J(1, "money")); await page.fill("#deposit", "9999"); await page.locator('form:has(#total) button[type=submit]').click(); await page.locator(".ad-formerror").waitFor(); ok("deposit larger than the total is refused", (await job(1)).deposit.amount === 124500 && (await page.inputValue("#deposit")) === "9999") })
  await step("mark paid asks first", async () => { await open(J(2, "money")); await press("Mark paid"); await page.getByRole("alertdialog").waitFor(); await page.keyboard.press("Escape"); await page.waitForTimeout(400); ok("mark paid: Escape changes nothing", !(await job(2)).paidAt); await press("Mark paid"); await yes("Mark paid"); await toast(/Marked paid/); ok("mark paid", (await job(2)).paidVia === "manual") })
  await step("mark delivered", async () => { await open(J(4, "files")); await press("Mark delivered"); await yes("Mark delivered"); await toast(/Marked delivered/); ok("mark delivered", (await job(4)).status === "delivered") })
  await step("upload renders", async () => { await open(J(8, "images")); await page.setInputFiles('.ad-drop input[type="file"]', `${REPO}/public/v4/render-examples/example-interior-render.webp`); await toast(/1 render added/); const j = await job(8); ok("upload renders", j.drafts.length === 1 && j.drafts[0].width > 0, JSON.stringify(j.drafts)); await page.locator(".ad-pick").first().waitFor() })
  await step("make drafts, Gemini away", async () => { await open(J(9, "images")); await press("Make drafts"); await page.locator(".ad-toast").first().waitFor({ timeout: 60000 }); ok("make drafts reports the problem", /0 draft\(s\) made.*Problems|stopped with an error/.test(await page.locator(".ad-toast").first().innerText()), await page.locator(".ad-toast").first().innerText()) })
  await step("4K, Gemini away", async () => { await open(J(6, "files")); ok("no 4K button before payment", !(await page.getByRole("button", { name: /4K files/ }).count())) })
  await step("storage recount", async () => { await open("/admin/storage"); await press("Count again"); await toast(/Counted \d+ files/); ok("storage recount", true) })
  await step("payment test", async () => { await open("/admin/storage"); await press("Make a $1 payment test"); await yes("Make the test job"); await page.waitForURL(/renders\/preview/, { timeout: 30000 }); const made = (await fake("/__list?prefix=renders/jobs/")).length; ok("payment test", made === 53, made) })
  await step("add client", async () => { await open("/admin/clients"); await press("Add a client"); await page.fill("#new-business", "Brand New Test"); await page.fill("#new-name", "Zed Test"); await page.getByRole("dialog").getByRole("button", { name: "Add client" }).click(); await page.waitForURL(/clients\/\d{8}-/); await toast(/Client added/); ok("add client", true) })
  await step("import client", async () => { await open("/admin/clients?add=1"); await page.getByRole("tab", { name: "Import a file" }).click(); await page.fill("#new-json", "{nope"); await press("Import client"); await page.locator(".ad-formerror").waitFor(); ok("bad import keeps the text", (await page.inputValue("#new-json")) === "{nope"); await page.fill("#new-json", JSON.stringify({ business: "Imported Test", name: "Imp", feeDollars: 900, startDate: "2026-12-01" })); await press("Import client"); await page.waitForURL(/clients\/\d{8}-/); ok("import client", true) })
  await step("log a change", async () => { await open(C(0, "changes")); const n = (await client(0)).updates.length; await page.fill("#title", "A made-up change"); await press("Log change"); await toast(/Change logged/); ok("log a change", (await client(0)).updates.length === n + 1); await page.getByText("A made-up change").first().waitFor() })
  await step("remove a change", async () => { const n = (await client(0)).updates.length; await press("Remove A made-up change"); await yes("Remove"); await toast(/Change removed/); ok("remove a change", (await client(0)).updates.length === n - 1) })
  await step("send changes", async () => { await press(/^Send 2 changes now/); await yes("Send now"); await toast(/Emailed 2 changes/); ok("send changes", (await client(0)).updates.every((u) => u.emailedAt)) })
  await step("month", async () => { await open(C(0, "numbers")); await page.fill("#leads", "12"); await page.fill("#spend", "2,600.50"); await page.fill("#clicks", "1500"); await press("Save month"); await toast(/saved\./); ok("month", (await client(0)).months.some((m) => m.leads === 12 && m.spend === 260050 && m.clicks === 1500)); const n = (await client(0)).months.length; await page.getByRole("button", { name: /^Remove / }).last().click(); await yes("Remove"); await toast(/Month removed/); ok("remove month", (await client(0)).months.length === n - 1) })
  await step("fix statuses", async () => { await open(C(0, "checkup")); await page.fill("#summary", "Typed but not saved"); await page.selectOption("#status-f0", "fixed"); await press("Save statuses"); await toast(/Statuses saved/); ok("fix statuses", (await client(0)).audit.findings[0].status === "fixed"); await page.waitForTimeout(500); ok("editor follows the saved status", (await page.inputValue("#f0-status")) === "fixed", await page.inputValue("#f0-status")); ok("saving statuses keeps unsaved words", (await page.inputValue("#summary")) === "Typed but not saved") })
  await step("price follows across tabs", async () => { await open(J(3, "money")); await page.fill("#total", "1300"); await page.fill("#deposit", "500"); await page.locator('form:has(#total) button[type=submit]').click(); await toast(/total of \$1,300/); await page.waitForTimeout(600); ok("price follows across tabs", (await page.inputValue("#amount")) === "1300", await page.inputValue("#amount")) })
  await step("Back keeps the list", async () => { await open("/admin/renders"); await page.getByRole("button", { name: /^Finished/ }).click(); await page.locator("tbody tr").first().click(); await page.waitForURL(/renders\/\d{8}-/); await page.goBack(); await page.locator("table").waitFor(); ok("Back keeps the list", (await page.getByRole("button", { name: /^Finished/ }).getAttribute("aria-pressed")) === "true" && page.url().includes("view=done"), page.url()) })
  await step("check-up", async () => {
    await open(C(3, "checkup")); await page.fill("#summary", "Made-up summary."); await press("Add a problem")
    await page.locator('input[name="finding-title"]').first().focus(); await page.evaluate(() => navigator.clipboard.writeText("First problem | why one | doing one | doing\nSecond problem | why two | doing two | fixed")); await page.keyboard.press("Control+V")
    ok("pasted lines become problems", (await page.locator('input[name="finding-title"]').count()) === 2)
    await press("Save draft"); await toast(/saved as a draft/); let c = await client(3); ok("check-up draft", c.audit.findings.length === 2 && c.audit.findings[1].status === "fixed" && !c.audit.publishedAt, JSON.stringify(c.audit)); const id = c.audit.findings[0].id
    await page.waitForTimeout(600); await page.locator('input[name="finding-title"]').first().fill("First problem, reworded"); await press("Publish on the dashboard"); await toast(/published on the dashboard/); c = await client(3); ok("check-up publish keeps ids", c.audit.publishedAt && c.stage === "setup" && c.audit.findings[0].id === id && /reworded/.test(c.audit.findings[0].title))
  })
  await step("welcome email", async () => { await open(C(2, "welcome")); const n = (await mails()).length; await press("Send the welcome email"); await yes("Cancel"); await page.waitForTimeout(300); ok("welcome: Cancel sends nothing", (await mails()).length === n); await press("Send the welcome email"); await yes("Send the email"); await toast(/Welcome email sent/); ok("welcome email", (await mails()).length === n + 1 && (await client(2)).welcomeSentAt) })
  await step("email preview", async () => { await open(C(0, "welcome")); await press("Preview email"); await page.frameLocator("iframe").getByText("Preview only, not sent").waitFor(); await page.screenshot({ path: `${OUT}/shots/email-preview.jpg`, type: "jpeg", quality: 72 }); await page.keyboard.press("Escape"); ok("email preview", true) })
  await step("details", async () => { await open(C(1, "details")); await page.fill("#d-email", "ana@example.test"); await page.uncheck('input[name="weeklyEmails"]'); await press("Save details"); await toast(/Details saved/); const c = await client(1); ok("details", c.client.email === "ana@example.test" && c.weeklyEmails === false && c.scope.length === 3 && c.fee === 120000) })
  await step("email failure is said", async () => { await fake("/__set", { mail: false }); await open(J(0, "comments")); await page.fill("#text", "Second reply"); await press("Post reply"); await page.locator('.ad-toast[data-tone="warn"]').filter({ hasText: "Email NOT sent" }).waitFor(); ok("email failure is said", true); await fake("/__set", { mail: true }) })
  // Keyboard
  await step("keyboard search", async () => { await open("/admin"); await page.keyboard.press("Control+K"); await page.getByRole("combobox", { name: /Search jobs/ }).fill("halfmoon"); await page.getByRole("option").filter({ hasText: "Job" }).first().waitFor(); await page.screenshot({ path: `${OUT}/shots/search.jpg`, type: "jpeg", quality: 72 }); await page.keyboard.press("Enter"); await page.waitForURL(/renders\/\d{8}-/); ok("keyboard search", true) })
  await step("keyboard tabs", async () => { await open(J(0, "images")); await page.locator("#tab-images").focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Enter"); ok("keyboard tabs", await page.locator("#text").isVisible()); ok("tab kept in the address", page.url().includes("tab=comments"), page.url()) })
  await step("table: search, sort, pages, back", async () => { await open("/admin/renders"); await page.keyboard.press("/"); await page.keyboard.type("kōwhai"); const n = await page.locator("tbody tr").count(); await page.fill('input[type="search"]', ""); await page.getByRole("button", { name: "Price" }).click(); const first = await page.locator("tbody tr").first().innerText(); await page.getByRole("button", { name: "Next page" }).click(); const two = await page.getByText(/^Page 2 of/).count(); ok("table: search, sort, pages", n > 0 && /7,250/.test(first) && two === 1, JSON.stringify([n, first, two])); await page.locator("tbody tr").first().click(); await page.waitForURL(/renders\/\d{8}-/); ok("row opens the job", true) })
  await step("no page transition", async () => { await open("/admin"); const s = await page.evaluate(() => ({ html: document.documentElement.className, pre: !!document.querySelector(".sk-preloader"), head: !!document.querySelector("header .sk-roll"), scroll: getComputedStyle(document.documentElement).scrollBehavior })); ok("no intro, no smooth scrolling in the admin", !/lenis|sk-preload/.test(s.html) && !s.pre && s.scroll === "auto", JSON.stringify(s)); const t = []; for (const [l, h] of [["Renders", "Renders"], ["Clients", "Google Ads clients"], ["Today", /need/], ["Renders", "Renders"]]) { const a = Date.now(); await page.locator(".ad-side").getByRole("link", { name: l }).first().click(); await page.getByRole("heading", { level: 1, name: h }).waitFor(); t.push(Date.now() - a) } const rsc = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => /_rsc/.test(e.name)).slice(-6).map((e) => [new URL(e.name).pathname, Math.round(e.responseStart - e.startTime), Math.round(e.duration)].join(" "))); console.log("NET moves", rsc.join(", ")); ok("moving between pages", true, t.join()); console.log("page moves ms", t.join()); for (const href of ["/admin/renders", "/admin/clients", "/admin", "/admin/storage", "/admin/renders"]) console.log("NET inside", href, await page.evaluate((href) => new Promise((done) => { const t0 = performance.now(), out = {}, was = document.querySelector("h1")?.textContent, at = () => Math.round(performance.now() - t0); const look = () => { if (!out.url && location.pathname === href) out.url = at(); if (!out.skel && document.querySelector(".ad-skel")) out.skel = at(); const h = document.querySelector("h1"); if (h && h.textContent !== was && h.offsetParent) { out.ready = at(); return done(JSON.stringify(out)) } if (at() > 5000) return done(JSON.stringify(out)); requestAnimationFrame(look) }; document.querySelector(`.ad-side nav a[href="${href}"]`).click(); look() }), href)); await page.goto(BASE + "/renders"); await page.waitForTimeout(1500); ok("public site keeps smooth scrolling", /lenis/.test(await page.evaluate(() => document.documentElement.className))) })
}

if (PART === "states") {
  const plain = await context(); const out = await plain.newPage(); watch(out)
  for (const p of ["/admin", "/admin/renders", `/admin/renders/${ID(0)}`, "/admin/clients", `/admin/clients/${ID(100)}`, "/admin/storage"]) await step(`signed out ${p}`, async () => { const bodies = []; out.on("response", async (r) => bodies.push(await r.text().catch(() => ""))); await out.goto(BASE + p); await out.waitForURL(/sign-in/); { const m = bodies.join("").match(/.{60}(Wainuiomata|example\.test|test-key|Halfmoon).{60}/); ok(`signed out ${p} shows nothing`, !m && bodies.length > 0, m?.[0]) }; ok(`signed out ${p} returns after`, decodeURIComponent(out.url()).includes(`to=${p}`), out.url()) })
  await out.setViewportSize({ width: 390, height: 844 }); await out.goto(`${BASE}/admin/sign-in?state=expired`); await out.screenshot({ path: `${OUT}/shots/sign-in-390.jpg`, type: "jpeg", quality: 80 }); { const b = await measure(out); ok("sign-in fits a phone", !b.length, b.join(" | ")) }
  const raw = (p, o) => fetch(BASE + p, { redirect: "manual", ...o })
  const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f }
  for (const [p, f] of [[`/api/renders/admin?job=${ID(2)}`, { action: "status", status: "paid" }], [`/api/clients/admin?client=${ID(102)}`, { action: "welcome" }]]) { const a = await raw(p, { method: "POST", body: form(f), headers: { accept: "application/json" } }), b = await raw(p, { method: "POST", body: form(f) }); ok(`signed out POST ${p.slice(0, 18)}`, a.status === 401 && b.status === 404, `${a.status} ${b.status}`) }
  ok("signed out changed nothing", !(await job(2)).paidAt && !(await client(2)).welcomeSentAt)
  for (const p of ["/api/admin/find", `/api/renders/file?job=${ID(0)}&d=0&w=160`, `/api/clients/admin?client=${ID(100)}&email=welcome`]) { const s = (await raw(p)).status; ok(`signed out GET ${p.slice(0, 30)}`, s === 404, s) }
  for (const [a, b] of [[`/api/renders/admin?job=${ID(0)}`, `/admin/renders/${ID(0)}`], ["/api/renders/admin", "/admin/renders"], ["/api/clients/admin", "/admin/clients"], ["/clients", "/admin/clients"], [`/renders/studio/${ID(0)}`, `/admin/renders/${ID(0)}?tab=images`], ["/api/renders/admin?drive=connected", "/admin/storage?drive=connected"]]) { const l = (await raw(a)).headers.get("location") || ""; ok(`old address ${a.split("?")[0]}`, l.replace(/^https?:\/\/[^/]+/, "") === b, l) }
  const old = await raw("/api/renders/admin", { headers: { cookie: `scalr_render_admin=${process.env.RENDER_ADMIN_TOKEN}` } }); ok("older sign-in is carried over", /scalr_admin=/.test(old.headers.get("set-cookie") || ""))
  ok("a sign-in can't be sent elsewhere", !/evil/.test((await raw("/api/renders/admin", { method: "POST", body: form({ action: "send-link", to: "//evil.test" }) })).headers.get("location")))
  await fake("/__reset")
  const ctx = await context({ viewport: { width: 390, height: 844 } }); const { page } = await signIn(ctx)
  const shot = (n) => page.screenshot({ path: `${OUT}/shots/${n}.jpg`, type: "jpeg", quality: 76 })
  await step("loading", async () => { await page.goto(BASE + "/admin/storage"); await settle(page); await fake("/__set", { slow: 1500 }); await page.locator(".ad-bar").getByRole("link", { name: /Renders/ }).click(); await page.locator(".ad-skel").first().waitFor({ timeout: 1200 }); await shot("loading-390"); ok("loading shows at once", true); await fake("/__set", { slow: 0 }); await page.locator("table").waitFor() })
  await step("storage down", async () => { await fake("/__set", { fail: "list" }); await page.goto(BASE + "/admin/renders"); await page.getByText("This page didn't load").waitFor({ timeout: 40000 }); await shot("error-390"); await fake("/__set", { fail: "" }); await page.getByRole("button", { name: "Try again" }).click(); await page.locator("table").waitFor(); ok("storage down, then Try again", true) })
  await step("missing job", async () => { await page.goto(`${BASE}/admin/renders/20200101-00000000`); await page.getByText("That record isn't here").waitFor(); ok("missing job", true) })
  await step("dialog on a phone", async () => { await page.goto(`${BASE}/admin/renders/${ID(2)}?tab=money`); await settle(page); await page.getByRole("button", { name: "Mark paid" }).click(); await page.waitForTimeout(300); await shot("confirm-390"); const b = await measure(page); ok("dialog on a phone", !b.length, b.join(" | ")); await page.keyboard.press("Escape") })
  await step("reads stay low", async () => { await fake("/__reset"); const c3 = await context({ viewport: { width: 1280, height: 860 } }, true); const q = (await signIn(c3)).page; const n = async () => (await fake("/__log")).filter((l) => l.read?.includes("jobs/")).length; await q.goto(BASE + "/admin/renders"); await settle(q); const a = await n(); await q.goto(BASE + "/admin/clients"); await settle(q); await q.goto(BASE + "/admin/renders"); await settle(q); const b = await n(); const all = (await fake("/__log")).filter((l) => l.read?.includes("jobs/")).map((l) => l.read.slice(-14, -5)); console.log("NET late reads", all.slice(a).join(","), "| twice before:", all.slice(0, a).filter((x, i, l) => l.indexOf(x) !== i).join(",")); ok("a second look at the list reads no job again", b === a, `${a} then ${b}`); await c3.close() })
  await step("signed out part-way", async () => { await page.goto(`${BASE}/admin/renders/${ID(0)}?tab=comments`); await settle(page); await page.fill("#text", "typed before the sign-in ran out"); await ctx.clearCookies(); await page.getByRole("button", { name: "Post reply" }).click(); await page.getByText("You're signed out").waitFor(); ok("signed out part-way keeps the words", (await page.inputValue("#text")).startsWith("typed")) })
  await fake("/__reset?kind=empty"); const c2 = await context({ viewport: { width: 1280, height: 860 } }); const e = (await signIn(c2)).page
  for (const [n, p, t] of [["today", "/admin", "all caught up"], ["renders", "/admin/renders", "No jobs yet"], ["clients", "/admin/clients", "No clients yet"], ["storage", "/admin/storage", "Not counted yet"]]) await step(`empty ${n}`, async () => { await e.goto(BASE + p); await e.getByText(t).first().waitFor(); await e.screenshot({ path: `${OUT}/shots/empty-${n}.jpg`, type: "jpeg", quality: 72 }); ok(`empty ${n}`, true) })
}
if (PART === "states") for (let i = problems.length; i--; ) if (/admin\/renders .*#441/.test(problems[i])) problems.splice(i, 1) // the storage-down page, on purpose
ok("no script or hydration errors", !problems.length, [...new Set(problems)].slice(0, 8).join(" || "))
await browser.close()
writeFileSync(`${OUT}/${PART}.json`, JSON.stringify(results, null, 1))
console.log(`${results.filter((r) => r.pass).length} of ${results.length} passed`)
