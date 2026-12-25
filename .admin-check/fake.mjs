// Pretend outside services. Control: POST /__set {fail,slow}, POST /__reset, GET /__log, GET /__blob?p=
import http from "node:http"
import { readFileSync } from "node:fs"
import { seed } from "./seed.mjs"
const ROOT = process.argv[2] || "."
const HOST = "https://teststore.private.blob.vercel-storage.com"
let store, log, mode
const put = (p, bytes, type) => store.set(p, { bytes, type, at: new Date() })
function reset(kind) {
  store = new Map(); log = []; mode = { fail: "", slow: 0, mail: true }
  if (kind === "empty") return
  const { jobs, clients, images } = seed()
  for (const [p, file] of images) put(p, readFileSync(`${ROOT}/public/v4/render-examples/${file}`), file.endsWith("png") ? "image/png" : "image/webp")
  for (const j of jobs) { put(`renders/jobs/${j.id}.json`, Buffer.from(JSON.stringify(j)), "application/json"); store.get(`renders/jobs/${j.id}.json`).at = new Date(j.updatedAt) }
  for (const c of clients) put(`clients/accounts/${c.id}.json`, Buffer.from(JSON.stringify(c)), "application/json")
  put("renders/storage.json", Buffer.from(JSON.stringify({ bytes: 612e6, files: 214, countedAt: new Date(Date.now() - 5 * 3600e3).toISOString() })), "application/json")
}
reset()
const meta = (p) => { const b = store.get(p); return { url: `${HOST}/${p}`, downloadUrl: `${HOST}/${p}?download=1`, pathname: p, size: b.bytes.length, contentType: b.type, contentDisposition: "inline", cacheControl: "public, max-age=0", uploadedAt: b.at.toISOString(), etag: `"${+b.at}-${b.bytes.length}"` } }
const body = async (req) => { const c = []; for await (const x of req) c.push(x); return Buffer.concat(c) }
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"); const host = req.headers["x-real-host"] || ""
  res.setHeader("access-control-allow-origin", "*"); res.setHeader("access-control-allow-headers", req.headers["access-control-request-headers"] || "*"); res.setHeader("access-control-allow-methods", "*"); res.setHeader("access-control-expose-headers", "*")
  const json = (v, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(v)) }
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end() }
  const data = await body(req)
  if (url.pathname === "/__reset") { reset(url.searchParams.get("kind")); return json({ ok: 1 }) }
  if (url.pathname === "/__set") { Object.assign(mode, JSON.parse(data)); return json(mode) }
  if (url.pathname === "/__log") return json(log)
  if (url.pathname === "/__blob") { const b = store.get(url.searchParams.get("p")); return b ? json(JSON.parse(b.bytes)) : json(null) }
  if (url.pathname === "/__list") return json([...store.keys()].filter((k) => k.startsWith(url.searchParams.get("prefix") || "")))
  if (mode.slow) await new Promise((r) => setTimeout(r, mode.slow))
  if (host.endsWith("blob.vercel-storage.com") && /private|public/.test(host)) {
    const p = decodeURIComponent(url.pathname.slice(1))
    if (mode.fail === "read" && p.includes("jobs/")) { log.push({ read: p, failed: 1 }); return json({ error: { code: "x", message: "down" } }, 503) }
    log.push({ read: p })
    const b = store.get(p); if (!b) return json({ error: { code: "not_found" } }, 404)
    const m = meta(p)
    res.writeHead(200, { "content-type": b.type, "content-length": b.bytes.length, "last-modified": b.at.toUTCString(), etag: m.etag, "content-disposition": "inline", "cache-control": "max-age=0" }); return res.end(b.bytes)
  }
  if (host === "vercel.com" || host === "blob.vercel-storage.com") {
    const rest = url.pathname.replace(/^\/api\/blob/, "")
    if (mode.fail === "list" && req.method === "GET") return json({ error: { code: "internal_server_error", message: "down" } }, 500)
    if (req.method === "PUT") {
      let p = url.searchParams.get("pathname") || decodeURIComponent(rest.slice(1))
      if (req.headers["x-add-random-suffix"] === "1") p = p.replace(/(\.[^.]+)$/, `-${Math.random().toString(36).slice(2, 10)}$1`)
      log.push({ put: p }); put(p, data, req.headers["x-content-type"] || { webp: "image/webp", png: "image/png", jpg: "image/jpeg", json: "application/json" }[p.split(".").pop()] || "application/octet-stream"); return json(meta(p))
    }
    if (req.method === "POST" && rest.startsWith("/delete")) { for (const u of JSON.parse(data).urls || []) store.delete(u.replace(`${HOST}/`, "")); return json({}) }
    const one = url.searchParams.get("url")
    if (one) { const p = one.replace(`${HOST}/`, ""); return store.has(p) ? json(meta(p)) : json({ error: { code: "not_found", message: "no" } }, 404) }
    const prefix = url.searchParams.get("prefix") || ""; log.push({ list: prefix })
    return json({ blobs: [...store.keys()].filter((k) => k.startsWith(prefix)).map(meta), hasMore: false })
  }
  if (host === "api.resend.com") { const m = JSON.parse(data); log.push({ mail: m }); return mode.mail ? json({ id: "test" }) : json({ message: "no" }, 500) }
  if (host === "api.stripe.com") { log.push({ stripe: url.pathname }); return json({ id: "cs_test_x", object: "checkout.session", status: "expired" }) }
  log.push({ other: `${req.method} ${host}${url.pathname}` }); json({ error: "not available in the test" }, 503)
}).listen(4010, () => console.log("fake services on 4010"))
