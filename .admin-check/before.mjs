// Pictures of the old admin (main), with the same made-up data. node before.mjs <repo> <out>
import { mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import { ID } from "./seed.mjs"
const [, , REPO, OUT] = process.argv
const { chromium } = createRequire(`${REPO}/package.json`)("playwright")
mkdirSync(`${OUT}/before`, { recursive: true })
const b = await chromium.launch({ args: ["--font-render-hinting=none"] }), ctx = await b.newContext({ timezoneId: "Pacific/Auckland", locale: "en-NZ" })
await ctx.addCookies(["scalr_render_admin", "scalr_clients_admin"].map((name) => ({ name, value: process.env.RENDER_ADMIN_TOKEN, url: "http://localhost:3000" })))
await ctx.route(/^https:/, (r) => r.abort())
const page = await ctx.newPage()
for (const w of [390, 768, 1440]) {
  await page.setViewportSize({ width: w, height: w < 810 ? 844 : 900 })
  for (const [n, p] of [["renders", "/api/renders/admin?view=all"], ["job-long", `/api/renders/admin?job=${ID(0)}`], ["clients", "/api/clients/admin"], ["client-long", `/api/clients/admin?client=${ID(100)}`]]) {
    await page.goto(`http://localhost:3000${p}`); await page.waitForLoadState("networkidle").catch(() => {})
    const wide = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    console.log(`${n} at ${w}: page ${wide[0]}px in a ${wide[1]}px window`)
    await page.screenshot({ path: `${OUT}/before/${n}-${w}.jpg`, type: "jpeg", quality: 72 })
  }
}
await b.close()
