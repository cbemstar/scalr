// Loaded into the site with NODE_OPTIONS. Every outside request goes to fake.mjs, so nothing real is reached.
import { createRequire } from "node:module"
const FAKE = "http://127.0.0.1:4010"
const local = (h) => /^(127\.0\.0\.1|localhost)(:|$)/.test(h)
const real = globalThis.fetch
globalThis.fetch = (input, init) => {
  const req = typeof input === "string" || input instanceof URL ? null : input
  const url = new URL(req ? req.url : String(input))
  if (local(url.host) || url.protocol !== "https:") return real(input, init)
  const headers = new Headers(init?.headers ?? req?.headers)
  headers.set("x-real-host", url.host)
  const to = `${FAKE}${url.pathname}${url.search}`
  return req ? real(new Request(to, req), { ...init, headers }) : real(to, { ...init, headers })
}
try {
  const require = createRequire(process.cwd() + "/package.json")
  const blobDir = createRequire(require.resolve("@vercel/blob"))
  const { Agent, setGlobalDispatcher } = blobDir("undici")
  class ToFake extends Agent {
    dispatch(opts, handler) {
      const host = new URL(String(opts.origin)).host
      if (local(host)) return super.dispatch(opts, handler)
      const h = opts.headers
      const headers = Array.isArray(h) ? [...h, "x-real-host", host] : { ...(h && Symbol.iterator in Object(h) ? Object.fromEntries(h) : h), "x-real-host": host }
      return super.dispatch({ ...opts, origin: FAKE, headers }, handler)
    }
  }
  setGlobalDispatcher(new ToFake())
} catch (e) {
  console.error("preload: undici not redirected", e.message)
}
