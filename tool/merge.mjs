import fs from "node:fs"
import path from "node:path"
const [src, out] = process.argv.slice(2)
const found = new Map(), v = { visited: [], errors: [] }, logs = []
fs.mkdirSync(out + "/shots", { recursive: true })
for (const d of fs.readdirSync(src).sort()) {
  const f = (n) => path.join(src, d, n), json = (n) => (fs.existsSync(f(n)) ? JSON.parse(fs.readFileSync(f(n))) : null)
  for (const x of json("issues.json") || []) { const k = [x.page, x.type, x.el, x.text].join("|"), e = found.get(k); if (e) { e.by = Math.max(e.by, x.by); for (const n in x.at) (e.at[n] ||= []).push(...x.at[n]) } else found.set(k, x) }
  const j = json("visited.json"); if (j) { Object.assign(v, { ...j, visited: [...v.visited, ...j.visited], errors: [...v.errors, ...j.errors] }) } else v.errors.push({ name: d, error: "no result" })
  if (fs.existsSync(f("shots"))) for (const s of fs.readdirSync(f("shots"))) fs.copyFileSync(path.join(src, d, "shots", s), path.join(out, "shots", s))
  for (const l of ["lint.log", "types.log", "run.log"]) if (fs.existsSync(f(l))) logs.push(`== ${d} ${l}\n` + fs.readFileSync(f(l), "utf8").split("\n").slice(-12).join("\n"))
}
fs.writeFileSync(out + "/issues.json", JSON.stringify([...found.values()].sort((a, b) => a.type.localeCompare(b.type) || a.page.localeCompare(b.page)), null, 1))
fs.writeFileSync(out + "/visited.json", JSON.stringify(v, null, 1))
fs.writeFileSync(out + "/logs.txt", logs.join("\n"))
console.log(found.size, "issues", v.visited.length, "visits", v.errors.length, "errors")
