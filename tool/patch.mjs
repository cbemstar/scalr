// Test runner only: the copy of the site on GitHub's machine reads made-up jobs and clients from disk.
import fs from "node:fs"
const f = process.argv[2] + "/src/lib/v4/renders.ts"
let s = fs.readFileSync(f, "utf8")
const at = "export async function readPrivateBlob(pathname: string): Promise<{ bytes: Buffer; contentType: string } | null> {"
if (!s.includes(at)) throw new Error("readPrivateBlob moved")
s = s.replace(at, at + `
  {
    const fs = await import("node:fs")
    const p = process.env.FIXTURE_DIR + "/" + pathname
    if (!pathname.includes("..") && fs.existsSync(p)) return { bytes: fs.readFileSync(p), contentType: pathname.endsWith(".json") ? "application/json" : "image/jpeg" }
    if (process.env.FIXTURE_DIR) return null
  }`)
fs.writeFileSync(f, s)
