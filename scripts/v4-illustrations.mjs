/**
 * Flat, monochrome illustrations for /v4 (public/v4/visuals/*.png), drawn in the same visual
 * language as the STORCK “How it works” cards: ink shapes, grey fills, white cards, DM Mono labels.
 * Each one is an SVG rendered to PNG with the pre-installed Playwright Chromium.
 *
 *   node scripts/v4-illustrations.mjs
 *
 * Every drawing sits inside a centred “safe area” so the cards that crop it (object-cover in
 * portrait or wide frames) never cut the subject.
 */
import { createRequire } from "node:module"
import { mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

// Playwright is pre-installed globally (not a project dependency), so load it via require.
const { chromium } = createRequire(import.meta.url)("playwright")

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "v4", "visuals")
mkdirSync(OUT, { recursive: true })

const C = {
  ink: "#111212",
  grey: "#cccccc",
  line: "#d9d9d9",
  muted: "#636363",
  card: "#ffffff",
  bg: "#ececec",
  darkBg: "#151616",
  darkCard: "#1f2121",
  darkLine: "#2e3131",
  darkGrey: "#4a4d4d",
}
const MONO = `font-family="DM Mono, monospace" font-weight="500" letter-spacing="0.06em"`
const SANS = `font-family="Plus Jakarta Sans, sans-serif" font-weight="600" letter-spacing="-0.02em"`

/* ── primitives ─────────────────────────────────────────── */
const rect = (x, y, w, h, r, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const bar = (x, y, w, fill = C.grey, h = 14) => rect(x, y, w, h, h / 2, fill)
const label = (x, y, text, fill = C.muted, size = 18, anchor = "start") =>
  `<text x="${x}" y="${y}" ${MONO} font-size="${size}" fill="${fill}" text-anchor="${anchor}">${text}</text>`
const card = (x, y, w, h, r = 22, fill = C.card) => rect(x, y, w, h, r, fill, `filter="url(#sh)"`)
const pill = (x, y, w, h, fill, text, color = "#fff", size = 17) =>
  rect(x, y, w, h, h / 2, fill) + label(x + w / 2, y + h / 2 + size * 0.36, text, color, size, "middle")
const check = (cx, cy, r, bg = C.ink, fg = "#fff") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><path d="M${cx - r * 0.42} ${cy + r * 0.02} l${r * 0.3} ${r * 0.3} l${r * 0.55} ${-r * 0.6}" stroke="${fg}" stroke-width="${r * 0.22}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
const dots = (x, y, cols, rows, gap, r, filledFn, on = C.ink, off = C.line) => {
  let s = ""
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) s += `<circle cx="${x + i * gap}" cy="${y + j * gap}" r="${r}" fill="${filledFn(i, j) ? on : off}"/>`
  return s
}
const arrow = (x1, y1, x2, y2, color = C.ink, w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 14
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
}
const envelope = (x, y, w, fill, stroke) => {
  const h = w * 0.68
  return rect(x, y, w, h, w * 0.08, fill, `stroke="${stroke}" stroke-width="3"`) +
    `<path d="M${x + w * 0.1} ${y + h * 0.18} L${x + w / 2} ${y + h * 0.55} L${x + w * 0.9} ${y + h * 0.18}" stroke="${stroke}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
}
const triangle = (cx, top, w, h, fill) => `<path d="M${cx} ${top} L${cx + w / 2} ${top + h} L${cx - w / 2} ${top + h} Z" fill="${fill}"/>`
const lineChart = (x, y, w, h, color = C.ink, base = C.line) =>
  `<path d="M${x} ${y + h} H${x + w}" stroke="${base}" stroke-width="2"/>` +
  `<path d="M${x} ${y + h * 0.88} C ${x + w * 0.15} ${y + h * 0.86}, ${x + w * 0.2} ${y + h * 0.6}, ${x + w * 0.32} ${y + h * 0.62} S ${x + w * 0.5} ${y + h * 0.38}, ${x + w * 0.61} ${y + h * 0.43} S ${x + w * 0.81} ${y + h * 0.12}, ${x + w} ${y + h * 0.06}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`

/* ── scenes (each draws in its own local box, then is fitted into the safe area) ─────────── */
const scenes = {
  /** Admin tasks → AI drafts → a person approves. 1000×560 */
  admin: { w: 1000, h: 560, draw: (d) => {
    const rows = [["ENQUIRY", 210], ["QUOTE", 170], ["INVOICE", 230]]
    let s = ""
    rows.forEach(([t, bw], i) => {
      const y = 40 + i * 170
      s += card(0, y, 320, 130) + label(32, y + 48, t) + bar(32, y + 72, bw) + bar(32, y + 96, bw * 0.6, C.line)
      s += `<path d="M320 ${y + 65} C 390 ${y + 65}, 380 280, 450 280" stroke="${C.grey}" stroke-width="3" fill="none"/>`
    })
    s += `<circle cx="500" cy="280" r="58" fill="${d ? "#fff" : C.ink}"/>` + label(500, 288, "AI", d ? C.ink : "#fff", 24, "middle")
    s += arrow(568, 280, 640, 280, d ? C.darkGrey : C.ink)
    s += card(660, 150, 340, 260) + label(692, 200, "DRAFT READY") + bar(692, 228, 260, C.ink) + bar(692, 256, 220) + bar(692, 284, 240, C.line)
    s += pill(692, 330, 170, 52, C.ink, "APPROVE") + check(900, 356, 26)
    return s
  } },
  /** Browser wireframe + phone. 1000×620 */
  website: { w: 1000, h: 620, draw: () => {
    let s = card(0, 0, 780, 560, 22)
    s += [0, 1, 2].map((i) => `<circle cx="${36 + i * 24}" cy="34" r="7" fill="${C.grey}"/>`).join("")
    s += rect(250, 20, 280, 28, 14, C.bg) + `<path d="M0 68 H780" stroke="${C.line}" stroke-width="2"/>`
    s += bar(40, 96, 90, C.ink, 16) + [0, 1, 2, 3].map((i) => bar(430 + i * 80, 97, 60)).join("") + pill(670, 88, 80, 34, C.ink, "", "#fff")
    s += bar(40, 160, 300, C.ink, 30) + bar(40, 204, 250, C.ink, 30) + bar(40, 262, 280) + bar(40, 288, 220, C.line)
    s += pill(40, 330, 190, 54, C.ink, "BOOK A CALL")
    s += rect(400, 150, 340, 240, 18, C.bg) + triangle(520, 240, 150, 150, C.grey) + triangle(620, 280, 120, 110, C.line) + `<circle cx="660" cy="210" r="24" fill="${C.grey}"/>`
    s += [0, 1, 2].map((i) => rect(40 + i * 236, 420, 216, 110, 16, C.bg) + bar(64 + i * 236, 450, 120, C.ink, 12) + bar(64 + i * 236, 474, 160, C.grey, 10) + bar(64 + i * 236, 494, 130, C.line, 10)).join("")
    // phone
    s += card(760, 150, 240, 470, 36) + rect(776, 166, 208, 438, 26, C.bg)
    s += rect(850, 178, 60, 14, 7, C.ink) + bar(796, 230, 150, C.ink, 18) + bar(796, 258, 120, C.ink, 18) + bar(796, 296, 160) + bar(796, 318, 110, C.line)
    s += pill(796, 352, 120, 40, C.ink, "CALL", "#fff", 14) + rect(796, 420, 168, 150, 14, "#fff") + triangle(860, 480, 90, 80, C.grey) + triangle(912, 510, 70, 50, C.line)
    return s
  } },
  /** Search bar + rising enquiries. 560×760 */
  ads: { w: 560, h: 760, draw: () => {
    let s = card(0, 0, 560, 96, 48)
    s += `<circle cx="56" cy="44" r="16" stroke="${C.ink}" stroke-width="4" fill="none"/><path d="M68 56 L80 68" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`
    s += label(104, 55, "PLUMBER NEAR ME", C.ink, 20) + rect(470, 28, 3, 40, 1, C.ink)
    s += card(0, 140, 560, 620, 26) + label(36, 196, "ENQUIRIES BY MONTH")
    const hs = [120, 150, 140, 200, 230, 290, 340]
    hs.forEach((h, i) => { s += rect(36 + i * 72, 700 - h, 48, h, 12, i === hs.length - 1 ? C.ink : i > 3 ? C.grey : C.line) })
    s += `<path d="M36 712 H524" stroke="${C.line}" stroke-width="2"/>`
    return s
  } },
  /** Follow-up sequence timeline. 560×800 */
  email: { w: 560, h: 800, draw: () => {
    const steps = [["WELCOME", "Sent on sign-up", true], ["DAY 3", "Answers common questions", false], ["AFTER THE JOB", "Asks for a review", false]]
    let s = `<path d="M70 90 V 650" stroke="${C.grey}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`
    steps.forEach(([t, sub, on], i) => {
      const y = 20 + i * 260
      s += `<circle cx="70" cy="${y + 70}" r="54" fill="${on ? C.ink : "#fff"}" ${on ? "" : `stroke="${C.ink}" stroke-width="3"`}/>`
      s += envelope(42, y + 51, 56, on ? C.ink : "#fff", on ? "#fff" : C.ink)
      s += card(150, y + 10, 410, 120, 20) + label(180, y + 58, t, C.ink, 19) + `<text x="180" y="${y + 94}" ${SANS} font-weight="500" font-size="22" fill="${C.muted}">${sub}</text>`
    })
    return s
  } },
  /** Article draft with keyword tags + edited check. 1000×620 */
  articles: { w: 1000, h: 620, draw: () => {
    let s = card(100, 0, 560, 620, 24)
    s += label(144, 62, "ARTICLE DRAFT") + bar(144, 96, 440, C.ink, 26) + bar(144, 134, 330, C.ink, 26)
    ;[420, 460, 380, 440, 300].forEach((w, i) => { s += bar(144, 200 + i * 34, w, i === 2 ? C.line : C.grey, 12) })
    s += rect(144, 380, 472, 150, 16, C.bg) + triangle(290, 420, 130, 110, C.grey) + triangle(400, 450, 100, 80, C.line)
    s += label(144, 580, "EDITED BY KARAN") + check(600, 572, 24)
    s += label(740, 196, "KEYWORDS")
    ;["AI FOR SMALL BUSINESS", "CHRISTCHURCH", "HOW TO"].forEach((t, i) => {
      const w = t.length * 12 + 50
      s += pill(740, 222 + i * 66, w, 48, i ? "#fff" : C.ink, t, i ? C.ink : "#fff", 16)
      if (i) s += rect(740, 222 + i * 66, w, 48, 24, "none", `stroke="${C.grey}" stroke-width="2"`)
    })
    return s
  } },
  /** One-page monthly report. 1000×620 */
  report: { w: 1000, h: 620, draw: () => {
    let s = card(120, 0, 760, 620, 24)
    s += label(164, 62, "MONTHLY REPORT") + label(836, 62, "1 PAGE", C.muted, 18, "end")
    ;[["ENQUIRIES", 0.85], ["TIME SAVED", 0.7], ["AD SPEND", 0.5]].forEach(([t, f], i) => {
      const x = 164 + i * 228
      s += rect(x, 96, 204, 130, 16, C.bg) + label(x + 22, 136, t, C.muted, 15) + bar(x + 22, 168, 150 * f, C.ink, 22) + bar(x + 22, 200, 110, C.line, 10)
    })
    s += lineChart(164, 270, 672, 180)
    s += label(164, 520, "NEXT MONTH") + bar(164, 546, 380) + bar(164, 572, 300, C.line)
    s += check(800, 548, 26)
    return s
  } },
  /** Calendar with a booked call (dark). 1000×600 */
  call: { w: 1000, h: 600, dark: true, draw: () => {
    let s = rect(150, 0, 700, 600, 26, C.darkCard)
    s += label(194, 62, "DECEMBER", "#fff", 20) + label(806, 62, "VIDEO CALL", C.darkGrey, 18, "end")
    const days = ["M", "T", "W", "T", "F"]
    days.forEach((d, i) => { s += label(230 + i * 128, 120, d, C.darkGrey, 18, "middle") })
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const x = 180 + c * 128, y = 146 + r * 100, on = r === 1 && c === 2
      s += rect(x, y, 100, 80, 14, on ? "#fff" : C.darkLine)
      s += label(x + 18, y + 34, String(1 + r * 7 + c).padStart(2, "0"), on ? C.ink : C.darkGrey, 18)
      if (on) s += bar(x + 18, y + 50, 56, C.ink, 10)
    }
    s += pill(560, 270, 230, 50, "#fff", "30 MIN · FREE", C.ink, 17)
    return s
  } },
  /** Where the week goes: admin blocks in each day. 1000×600 */
  week: { w: 1000, h: 600, draw: () => {
    let s = card(80, 0, 840, 600, 24) + label(124, 62, "WHERE THE WEEK GOES")
    s += `<rect x="560" y="40" width="22" height="22" rx="6" fill="${C.ink}"/>` + label(594, 58, "ADMIN", C.ink, 17)
    s += `<rect x="704" y="40" width="22" height="22" rx="6" fill="${C.grey}"/>` + label(738, 58, "THE REAL WORK", C.muted, 17)
    const cols = [[3, 2], [2, 3], [4, 1], [3, 2], [2, 2]]
    ;["MON", "TUE", "WED", "THU", "FRI"].forEach((d, i) => {
      const x = 140 + i * 152
      let y = 500
      const [work, admin] = cols[i]
      for (let k = 0; k < work; k++) { y -= 64; s += rect(x, y, 112, 56, 12, C.grey) }
      for (let k = 0; k < admin; k++) { y -= 64; s += rect(x, y, 112, 56, 12, C.ink) }
      s += label(x + 56, 548, d, C.muted, 17, "middle")
    })
    return s
  } },
  /** A draft waiting for a person to approve it. 1000×600 */
  approval: { w: 1000, h: 600, draw: () => {
    let s = card(120, 20, 620, 420, 28) + `<path d="M200 440 L 180 510 L 270 440 Z" fill="#fff"/>`
    s += label(170, 90, "REPLY DRAFTED BY AI") + bar(170, 126, 480, C.ink, 18) + bar(170, 160, 520) + bar(170, 188, 460) + bar(170, 216, 380, C.line)
    s += rect(170, 268, 160, 56, 28, "#fff", `stroke="${C.ink}" stroke-width="3"`) + label(250, 303, "EDIT", C.ink, 18, "middle")
    s += pill(350, 268, 200, 56, C.ink, "APPROVE", "#fff", 18)
    // cursor
    s += `<path d="M520 300 L 520 372 L 540 354 L 556 388 L 570 381 L 555 348 L 582 346 Z" fill="${C.ink}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`
    s += card(700, 300, 240, 140, 22) + check(760, 370, 32) + label(810, 362, "SENT", C.ink, 18) + label(810, 392, "AFTER YOU", C.muted, 15)
    return s
  } },
  /** Opportunity tiers (AI audit). 1000×600 */
  tiers: { w: 1000, h: 600, draw: () => {
    let s = ""
    ;[["QUICK WINS", C.ink], ["NEXT", C.grey], ["LATER", C.line]].forEach(([t, f], i) => {
      const y = 30 + i * 180
      s += triangle(330, y, 200, 120, f) + label(330, y + 160, t, C.muted, 18, "middle")
    })
    s += card(520, 90, 420, 400, 24) + label(556, 146, "AI AUDIT")
    ;[["Enquiry replies", 1], ["Quotes from notes", 1], ["Invoice chasing", 0], ["Weekly report", 0]].forEach(([t, on], i) => {
      const y = 196 + i * 70
      s += `<rect x="556" y="${y - 22}" width="28" height="28" rx="8" fill="${on ? C.ink : C.line}"/>` + `<text x="600" y="${y}" ${SANS} font-weight="500" font-size="22" fill="${C.ink}">${t}</text>`
    })
    return s
  } },
  /** Search bar + chart side by side (wide cards). 1000×560 */
  adsWide: { w: 1000, h: 560, draw: () => {
    let s = card(0, 40, 420, 96, 48)
    s += `<circle cx="56" cy="84" r="16" stroke="${C.ink}" stroke-width="4" fill="none"/><path d="M68 96 L80 108" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`
    s += label(104, 95, "PLUMBER NEAR ME", C.ink, 20)
    s += label(0, 200, "PEOPLE ALREADY LOOKING") + arrow(300, 194, 400, 194, C.grey)
    s += card(460, 0, 540, 560, 26) + label(496, 56, "ENQUIRIES BY MONTH")
    const hs = [120, 150, 140, 200, 230, 290, 360]
    hs.forEach((h, i) => { s += rect(496 + i * 68, 500 - h, 46, h, 12, i === hs.length - 1 ? C.ink : i > 3 ? C.grey : C.line) })
    s += `<path d="M496 512 H964" stroke="${C.line}" stroke-width="2"/>`
    return s
  } },
  /** Follow-up sequence, left to right (wide cards). 1000×420 */
  emailWide: { w: 1000, h: 420, draw: () => {
    const steps = [["WELCOME", "On sign-up", true], ["DAY 3", "Common questions", false], ["AFTER THE JOB", "Review request", false]]
    let s = `<path d="M120 90 H 880" stroke="${C.grey}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`
    steps.forEach(([t, sub, on], i) => {
      const cx = 120 + i * 380
      s += `<circle cx="${cx}" cy="90" r="64" fill="${on ? C.ink : "#fff"}" ${on ? "" : `stroke="${C.ink}" stroke-width="3"`}/>`
      s += envelope(cx - 34, 67, 68, on ? C.ink : "#fff", on ? "#fff" : C.ink)
      s += card(cx - 120, 200, 240, 140, 20) + label(cx, 256, t, C.ink, 19, "middle") + `<text x="${cx}" y="${296}" ${SANS} font-weight="500" font-size="22" fill="${C.muted}" text-anchor="middle">${sub}</text>`
    })
    return s
  } },
  /** Dark textured backdrop (founder banner, contact block): dot grid + line. 1000×560 */
  backdrop: { w: 1000, h: 560, dark: true, draw: () =>
    dots(20, 20, 26, 14, 38, 5, (i, j) => j > 13 - i * 0.5, "#3a3d3d", "#202222") +
    `<path d="M0 480 C 200 470, 260 330, 420 340 S 640 200, 780 220 S 940 90, 1000 70" stroke="#5a5e5e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
}

/* ── render ─────────────────────────────────────────── */
// [file, width, height, scene, safe-area fraction of width, of height]
// Narrow safe widths are for images that get cropped into tall frames (About, blog cards, the
// dark “Free call” card); full ones for images shown whole (Services) or in matching frames.
const outputs = [
  ["ai-admin", 2000, 1200, "admin", 0.84, 0.8],
  ["websites", 2000, 1200, "website", 0.64, 0.8],
  ["google-ads", 900, 1200, "ads", 0.82, 0.76],
  ["email", 900, 1200, "email", 0.86, 0.76],
  ["google-ads-wide", 1600, 1200, "adsWide", 0.8, 0.66],
  ["email-wide", 1600, 1200, "emailWide", 0.82, 0.6],
  ["articles", 1600, 1200, "articles", 0.8, 0.72],
  ["report", 2000, 1200, "report", 0.62, 0.78],
  ["intro-call", 2000, 1200, "call", 0.42, 0.62],
  ["time-audit", 1200, 1400, "week", 0.86, 0.66],
  ["approval", 1200, 1400, "approval", 0.86, 0.66],
  ["founder", 2133, 1200, "backdrop", 1.05, 1.05],
  ["contact", 2000, 1200, "backdrop", 1.05, 1.05],
  ["article-ai-consultant", 1800, 1200, "tiers", 0.4, 0.6],
  ["article-claude-business", 1800, 1200, "approval", 0.4, 0.6],
  ["article-ai-week", 1800, 1200, "week", 0.4, 0.6],
]

function svg(W, H, sceneKey, fw, fh) {
  const sc = scenes[sceneKey]
  const backdrop = sceneKey === "backdrop"
  const sw = W * fw, shh = H * fh
  const k = backdrop ? Math.max(sw / sc.w, shh / sc.h) : Math.min(sw / sc.w, shh / sc.h)
  const tx = (W - sc.w * k) / 2, ty = (H - sc.h * k) / 2
  const bg = sc.dark ? C.darkBg : C.bg
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000" flood-opacity="${sc.dark ? 0.3 : 0.06}"/></filter></defs>
  <rect width="100%" height="100%" fill="${bg}"/>
  <g transform="translate(${tx} ${ty}) scale(${k})">${sc.draw(sc.dark)}</g></svg>`
}

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, W, H, key, fw, fh] of outputs) {
  await page.setViewportSize({ width: W, height: H })
  await page.setContent(`<!doctype html><html><head>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=DM+Mono:wght@500&display=swap" rel="stylesheet">
    <style>html,body{margin:0}</style></head><body>${svg(W, H, key, fw, fh)}</body></html>`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: join(OUT, `${name}.png`), clip: { x: 0, y: 0, width: W, height: H } })
  console.log("rendered", name)
}
await browser.close()
