import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { chromium, webkit } from "playwright"
const sharp = createRequire(path.resolve("../site/package.json"))("sharp")
const BASE = "http://localhost:3000", OUT = process.env.OUT
const DETECT = fs.readFileSync("detect.js", "utf8")
const WIDE = [320, 344, 360, 375, 393, 412, 430, 480, 540, 600, 700, 768, 809, 810, 912, 1024, 1112, 1199, 1200, 1280, 1366, 1440, 1728, 1920, 2560]
const SOME = [320, 360, 393, 430, 540, 768, 810, 1024, 1199, 1200, 1440]
const LONG = "Whare-Pukapuka-Development-Stage-2-Elevations-and-Site-Plan-FINAL-revision-C-approved-for-marketing-2026.pdf"
const J = "20261201-aaaaaaa"
const xml = await (await fetch(BASE + "/sitemap.xml")).text()
const routes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
const more = ["/renders/terms", "/renders/studio/20261201-aaaaaaa1", "/clients/sample", "/clients/20261201-ccccccc1", "/clients/20261201-ccccccc2", "/clients/20261201-ccccccc9", "/no-such-page", "/blog/no-such-article",
  ...["home", "family", "townhouses", "duplex", "small", "apartments"].map((h) => "/3d/" + h), ...[1, 2, 3, 4, 5, 6].map((n) => `/renders/preview/${J}${n}`), `/renders/preview/${J}3?checkout=error`]
const pages = [...new Set([...routes, ...more])].map((p) => ({ name: p, path: p, widths: WIDE }))
const click = async (p, l) => { await l.scrollIntoViewIfNeeded({ timeout: 4000 }); await l.evaluate((e) => e.click()); await p.waitForTimeout(250) }
const states = [
  ["home with cookie notice", "/", async () => {}, { cookie: false }],
  ["cookies page unanswered", "/cookies", async () => {}, { cookie: false }],
  ["renders with cookie notice", "/renders", async () => {}, { cookie: false }],
  ["menu open", "/", async (p) => { await click(p, p.getByRole("button", { name: "Open menu" }).first()); await p.waitForTimeout(700) }, { noscroll: true }],
  ["chat open", "/about", async (p) => { await click(p, p.getByRole("button", { name: "Ask about Scalr" })) }, { noscroll: true }],
  ["chat with long messages", "/about", async (p) => {
    await click(p, p.getByRole("button", { name: "Ask about Scalr" }))
    await p.getByPlaceholder("Type your question…").fill("My site is https://www.a-very-long-made-up-business-name-for-testing.co.nz/services/exterior-cleaning/christchurch?utm_source=newsletter and averyveryverylongunbrokenwordthatneverends@example.co.nz")
    await click(p, p.getByRole("button", { name: "Send", exact: true })); await p.waitForTimeout(600) }, { noscroll: true }],
  ["contact errors", "/contact", async (p) => { await click(p, p.locator("main form button[type=submit]").first()) }],
  ["contact long values", "/contact", async (p) => { const f = p.locator("main form"); await f.locator("input[type=email]").first().fill("averyveryverylongaddress.for.testing@a-very-long-made-up-business-name.co.nz"); const s = f.locator("select").first(); if (await s.count()) { const o = await s.locator("option").allTextContents(); await s.selectOption({ index: o.indexOf(o.slice(1).sort((a, b) => b.length - a.length)[0]) }) } }],
  ["contact fallback", "/contact", async (p) => { const f = p.locator("main form"); await f.locator("input:visible").nth(0).fill("Sam Sample"); await f.locator("input[type=email]").first().fill("sam@example.co.nz"); await f.locator("select").first().selectOption({ index: 1 }); await f.locator("textarea").first().fill("Hello"); await click(p, f.locator("button[type=submit]").first()); await p.waitForTimeout(800) }],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n < 6 ? `start step ${n + 1} with errors` : n === 6 ? "start result sent" : "start result fallback", "/start", async (p) => {
    const next = () => click(p, p.locator("main form button[type=submit]"))
    for (let i = 0; i < Math.min(n, 6); i++) {
      if (i < 5) { for (const f of await p.locator("main form fieldset").all()) for (const x of (await f.locator("input").all()).slice(0, (await f.locator("input[type=checkbox]").count()) ? 3 : 1)) await x.evaluate((e) => e.click()) }
      else { const t = p.locator("main form input[type=text], main form input:not([type])"); await p.locator("main form input[autocomplete=name]").fill("Sam Sample"); await p.locator("main form input[type=email]").fill("sam@example.co.nz") }
      await next(); await p.waitForTimeout(300)
    }
    if (n < 6) await next(); else await p.waitForTimeout(800)
  }, { startFail: n === 7 }]),
  ["upload errors", "/renders", async (p) => { await click(p, p.locator("#upload button[type=submit]")) }, { shot: "#upload" }],
  ["upload long files", "/renders", async (p) => {
    await p.locator("#upload input[type=file]").first().setInputFiles([{ name: LONG, mimeType: "application/pdf", buffer: Buffer.from("x") }, { name: "plan.dwg", mimeType: "", buffer: Buffer.from("x") }]); await p.waitForTimeout(900)
    await p.locator("#upload input[type=file]").first().setInputFiles([{ name: "Averyveryverylongunbrokenfilenamewithnospacesordashesatallthatcannotwrapanywhere.exe", mimeType: "application/x-msdownload", buffer: Buffer.from("x") }]).catch(() => {}); await p.waitForTimeout(300) }, { shot: "#upload" }],
  ["upload sent", "/renders", async (p) => {
    await p.locator("#upload input[type=file]").first().setInputFiles([{ name: "plan.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") }]); await p.waitForTimeout(1500)
    await p.locator("#r-name").fill("Sam Sample"); await p.locator("#r-email").fill("averyveryverylongaddress.for.testing@a-very-long-made-up-business-name.co.nz"); await p.locator("#r-terms").evaluate((e) => e.click())
    await click(p, p.locator("#upload button[type=submit]")); await p.waitForTimeout(4500) }, { shot: "#upload" }],
  ["brief builder all picked", "/renders/what-to-send", async (p) => { for (const c of await p.locator("#brief input[type=checkbox]").all()) await c.evaluate((e) => e.click()); await p.locator("#brief-notes").fill("averyveryverylongunbrokenwordthatneverendsforatestofwrapping https://example.co.nz/a/very/long/address/for/a/test/of/wrapping"); await p.waitForTimeout(200) }, { shot: "#brief" }],
  ["brief builder views only", "/renders/what-to-send", async (p) => { for (const c of await p.locator("#brief fieldset").first().locator("input").all()) await c.evaluate((e) => e.click()) }, { shot: "#brief" }],
  ["faqs open", "/renders", async (p) => { for (const b of (await p.locator("main button[aria-expanded=false][aria-controls]").all()).slice(0, 1)) await click(p, b) }],
  ["dashboard everything open", "/clients/sample", async (p) => { for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelectorAll("main button[aria-expanded=false]").forEach((b) => b.checkVisibility({ visibilityProperty: true }) && b.click())); await p.waitForTimeout(700) } const a = p.getByRole("button", { name: /^See all/ }); if (await a.count()) await click(p, a); await p.waitForTimeout(700) }],
  ["dashboard long content open", "/clients/20261201-ccccccc1", async (p) => { for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelectorAll("main button[aria-expanded=false]").forEach((b) => b.checkVisibility({ visibilityProperty: true }) && b.click())); await p.waitForTimeout(700) } const a = p.getByRole("button", { name: /^See all/ }); if (await a.count()) await click(p, a); await p.waitForTimeout(700) }],
  ["review approve step", `/renders/preview/${J}2`, async (p) => { await click(p, p.getByRole("button", { name: "Approve renders" })) }],
  ["3d home opened", "/renders/interactive-3d", async (p) => { const b = p.locator("main canvas").first(); const o = p.getByRole("button", { name: /open|start|3d|load/i }).first(); if (await o.count()) await click(p, o); await p.waitForTimeout(4000) }],
  ["work filter", "/work", async (p) => { const b = p.locator("main [role=group] button").last(); await click(p, b); await p.waitForTimeout(1800) }],
].map(([name, path, act, o]) => ({ name, path, act, widths: SOME, ...o }))
const SH = +(process.env.SHARD || 0), SHN = +(process.env.SHARDS || 1)
const FRESH = JSON.parse(fs.readFileSync("../run.json")).fresh
const jobs = FRESH ? FRESH.flatMap((p) => [320, 360, 430].map((w) => ({ name: p + " fresh " + w, path: p, widths: [w], fresh: w }))) : [...pages, ...states]
const all = jobs.filter((_, i) => i % SHN === SH)
const found = new Map(), errors = [], visited = []
async function visit(browser, engine, job) {
  const ctx = await browser.newContext({ viewport: { width: job.fresh || 393, height: job.fresh ? 800 : 852 }, reducedMotion: "reduce", serviceWorkers: "block" })
  await ctx.addCookies([1, 2, 3, 4, 5, 6].map((n) => ({ name: `scalr_rk_${J}${n}`, value: "madeupkey", url: BASE })).concat([1, 2].map((n) => ({ name: `scalr_ck_20261201-ccccccc${n}`, value: "madeupkey", url: BASE }))))
  if (job.cookie !== false) await ctx.addInitScript(() => { try { localStorage.setItem("scalr_cookie_choice", JSON.stringify({ choice: "denied", at: Date.now() })) } catch {} })
  await ctx.route((u) => u.hostname !== "localhost", (r) => r.abort())
  await ctx.route("**/api/chat", (r) => r.fulfill({ status: 200, contentType: "text/plain", body: "Kia ora! Here's the page: https://www.scalr.co.nz/blog/missed-calls-ai-receptionist-or-text-back-and-a-very-long-made-up-address-for-testing and an averyveryverylongunbrokenwordthatneverendsforatest." }))
  await ctx.route("**/api/contact", (r) => r.fulfill({ status: 500, body: "" }))
  await ctx.route("**/api/start", (r) => r.fulfill({ status: job.startFail ? 500 : 200, contentType: "application/json", body: "{}" }))
  await ctx.route("**/api/renders/order", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"id":"20261201-aaaaaaa1"}' }))
  await ctx.route("**/api/renders/upload", async (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"type":"blob.generate-client-token","clientToken":"vercel_blob_client_madeup_madeup"}' }))
  await ctx.route(/blob\.vercel-storage\.com|vercel\.com\/api\/blob/, (r) => r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, contentType: "application/json", body: '{"url":"https://madeup.blob.vercel-storage.com/renders/uploads/a/plan.pdf","downloadUrl":"https://madeup.blob.vercel-storage.com/renders/uploads/a/plan.pdf","pathname":"renders/uploads/a/plan.pdf","contentType":"application/pdf","contentDisposition":"inline"}' }))
  const p = await ctx.newPage()
  try {
    if (job.fresh) await p.addInitScript(() => { window.__slow = true })
    const res = await p.goto(BASE + job.path, { waitUntil: "load", timeout: 30000 })
    await p.evaluate(() => document.fonts.ready.then(() => 1))
    await p.waitForTimeout(500)
    const reveal = async () => { await p.evaluate(async () => { const h = document.documentElement.scrollHeight; const nap = (n) => new Promise((r) => setTimeout(r, n))
      for (let pass = 0; pass < 3; pass++) { for (let y = 0; y < h; y += 350) { window.scrollTo(0, y); await nap(document.documentElement.clientWidth && window.__slow ? 200 : 60) }
        if (![...document.querySelectorAll("[data-sk-reveal]")].some((e) => getComputedStyle(e).opacity < 0.9 && e.checkVisibility())) break }
      for (const i of document.images) i.loading = "eager"
      const t = Date.now(); while (Date.now() - t < 6000 && [...document.images].some((i) => i.src && !i.complete)) await nap(100)
      window.scrollTo(0, 0) }); await p.waitForTimeout(700) }
    if (!job.noscroll) await reveal()
    if (job.act) await job.act(p)
    await p.evaluate(DETECT)
    visited.push({ engine, name: job.name, status: res?.status() })
    const shots = job.fresh ? [job.fresh] : engine === "webkit" ? [360] : [820, 1280]
    const h = 900
    for (const w of [...new Set([...job.widths, ...shots])].sort((a, b) => a - b)) {
      await p.setViewportSize({ width: w, height: w < 810 ? 800 : h })
      await p.waitForTimeout(w % 2 ? 90 : 140)
      if (job.widths.includes(w)) for (const x of await (async () => {
        const one = await p.evaluate(() => window.__detect()); if (!one.some((q) => /overlaps|word-broken|off-screen|cut-off|out-of/.test(q.type))) return one
        await p.waitForTimeout(450); const key = (q) => q.type + q.el + q.text, two = await p.evaluate(() => window.__detect()), was = new Set(one.map(key)); return two.filter((q) => was.has(key(q))) })()) {
        const k = [job.name, x.type, x.el, x.text].join("|"); const e = found.get(k) || { page: job.name, ...x, by: 0, at: {} }
        e.by = Math.max(e.by, x.by); (e.at[engine] ||= []).push(w); found.set(k, e)
      }
      if (shots.includes(w)) {
        if (w >= 810 && !job.noscroll && !job.shot) await reveal()
        const f = `${OUT}/shots/${job.fresh ? engine[0] : ""}${w}-${job.name.replace(/[^a-z0-9]+/gi, "_") || "home"}.jpg`
        const target = job.shot && p.locator(job.shot).first()
        const buf = target ? await target.screenshot({ timeout: 15000 }) : await p.screenshot({ fullPage: !job.noscroll && !/^\/3d/.test(job.path), timeout: 30000 })
        const { width, height } = await sharp(buf).metadata(), slice = w < 500 ? 1700 : 2600, n = Math.min(Math.ceil(height / slice), w < 500 ? 12 : 5)
        const parts = await Promise.all(Array.from({ length: n }, (_, i) => sharp(buf).extract({ left: 0, top: i * slice, width, height: Math.min(slice, height - i * slice) }).toBuffer()))
        const sheet = await sharp({ create: { width: n * (width + 24), height: Math.min(slice, height), channels: 3, background: "#ff00aa" } }).composite(parts.map((input, i) => ({ input, left: i * (width + 24), top: 0 }))).png().toBuffer()
        fs.mkdirSync(path.dirname(f), { recursive: true })
        await sharp(sheet).resize({ width: w < 500 ? undefined : Math.round(n * (width + 24) * 0.6), withoutEnlargement: true }).jpeg({ quality: 52, mozjpeg: true }).toFile(f)
      }
    }
  } catch (e) { errors.push({ engine, name: job.name, error: String(e).slice(0, 400) }) } finally { await ctx.close() }
}
const t0 = Date.now()
for (const [engine, type, conc] of [["chromium", chromium, 4], ["webkit", webkit, 4]].filter(([n]) => !process.env.ENGINE || n === process.env.ENGINE)) {
  const b = await type.launch(); const q = [...all]
  await Promise.all(Array.from({ length: conc }, async () => { while (q.length) await visit(b, engine, q.shift()) }))
  await b.close(); console.log(engine, "done", Math.round((Date.now() - t0) / 1000) + "s")
}
const list = [...found.values()].sort((a, b) => a.type.localeCompare(b.type) || a.page.localeCompare(b.page))
fs.writeFileSync(`${OUT}/issues.json`, JSON.stringify(list, null, 1))
fs.writeFileSync(`${OUT}/visited.json`, JSON.stringify({ widths: WIDE, stateWidths: SOME, pages: pages.length, states: states.length, visited, errors }, null, 1))
console.log(list.length, "issues,", errors.length, "errors")
for (const e of errors) console.log("ERR", e.engine, e.name, e.error.split("\n")[0])
