/**
 * In-article illustrations for the blog posts (public/v4/visuals/posts/*.png), drawn in the same
 * flat, monochrome language as scripts/v4-illustrations.mjs: ink shapes, grey fills, white cards,
 * DM Mono labels, Plus Jakarta Sans text. Each one is an SVG rendered to PNG with Playwright.
 *
 *   node scripts/article-illustrations.mjs            # all
 *   node scripts/article-illustrations.mjs missed-    # only names starting with "missed-"
 *
 * Fonts: the page links Google Fonts; if that can't load, install DM Mono (500) and
 * Plus Jakarta Sans locally first, or labels fall back to system fonts.
 *
 * Every image is 1600×1000 so it sits full width in the 986px article column without cropping.
 * Keep the wording in each drawing in step with the article text it sits next to.
 */
import { createRequire } from "node:module"
import { mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const { chromium } = createRequire(import.meta.url)("playwright")

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "v4", "visuals", "posts")
mkdirSync(OUT, { recursive: true })

/* ── palette + primitives (same values as v4-illustrations.mjs) ─────────── */
const C = { ink: "#111212", grey: "#cccccc", line: "#d9d9d9", muted: "#636363", card: "#ffffff", bg: "#ececec" }
const MONO = `font-family="DM Mono, monospace" font-weight="500" letter-spacing="0.06em"`
const SANS = `font-family="Plus Jakarta Sans, sans-serif"`
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const rect = (x, y, w, h, r, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const bar = (x, y, w, fill = C.grey, h = 14) => rect(x, y, w, h, h / 2, fill)
const label = (x, y, text, fill = C.muted, size = 18, anchor = "start") =>
  `<text x="${x}" y="${y}" ${MONO} font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(text)}</text>`
/** Sans text; `lines` is a string or an array of pre-broken lines. */
const text = (x, y, lines, { size = 22, fill = C.ink, weight = 500, anchor = "start", lh = 1.35 } = {}) =>
  [].concat(lines).map((l, i) =>
    `<text x="${x}" y="${y + i * size * lh}" ${SANS} font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(l)}</text>`).join("")
const card = (x, y, w, h, r = 22, fill = C.card) => rect(x, y, w, h, r, fill, `filter="url(#sh)"`)
const pill = (x, y, w, h, fill, t, color = "#fff", size = 17) =>
  rect(x, y, w, h, h / 2, fill) + label(x + w / 2, y + h / 2 + size * 0.36, t, color, size, "middle")
const outlinePill = (x, y, w, h, t, size = 17) =>
  rect(x, y, w, h, h / 2, "#fff", `stroke="${C.ink}" stroke-width="3"`) + label(x + w / 2, y + h / 2 + size * 0.36, t, C.ink, size, "middle")
const check = (cx, cy, r, bg = C.ink, fg = "#fff") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><path d="M${cx - r * 0.42} ${cy + r * 0.02} l${r * 0.3} ${r * 0.3} l${r * 0.55} ${-r * 0.6}" stroke="${fg}" stroke-width="${r * 0.22}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
const cross = (cx, cy, r, bg = C.line, fg = C.ink) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><path d="M${cx - r * 0.36} ${cy - r * 0.36} L${cx + r * 0.36} ${cy + r * 0.36} M${cx + r * 0.36} ${cy - r * 0.36} L${cx - r * 0.36} ${cy + r * 0.36}" stroke="${fg}" stroke-width="${r * 0.2}" stroke-linecap="round"/>`
const box = (x, y, s, on) => on
  ? rect(x, y, s, s, s * 0.28, C.ink) + `<path d="M${x + s * 0.26} ${y + s * 0.52} l${s * 0.17} ${s * 0.17} l${s * 0.32} ${s * 0.36 * -1}" stroke="#fff" stroke-width="${s * 0.12}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  : rect(x, y, s, s, s * 0.28, "#fff", `stroke="${C.grey}" stroke-width="3"`)
const arrow = (x1, y1, x2, y2, color = C.ink, w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 14
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
}
const curve = (x1, y1, x2, y2, color = C.grey) =>
  `<path d="M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}" stroke="${color}" stroke-width="3" fill="none"/>`
const triangle = (cx, top, w, h, fill) => `<path d="M${cx} ${top} L${cx + w / 2} ${top + h} L${cx - w / 2} ${top + h} Z" fill="${fill}"/>`
const toggle = (x, y, on) => rect(x, y, 72, 40, 20, on ? C.ink : C.line) + `<circle cx="${on ? x + 52 : x + 20}" cy="${y + 20}" r="14" fill="#fff"/>`
const cursor = (x, y) => `<path d="M${x} ${y} L ${x} ${y + 72} L ${x + 20} ${y + 54} L ${x + 36} ${y + 88} L ${x + 50} ${y + 81} L ${x + 35} ${y + 48} L ${x + 62} ${y + 46} Z" fill="${C.ink}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`

/* icons, drawn in a box of size s at (x, y) */
const icon = {
  phone: (cx, cy, s, c) => {
    const w = s * 0.5, h = s * 0.82
    return rect(cx - w / 2, cy - h / 2, w, h, w * 0.2, "none", `stroke="${c}" stroke-width="${s * 0.07}"`) + bar(cx - w * 0.18, cy + h * 0.3, w * 0.36, c, s * 0.06)
  },
  bubble: (cx, cy, s, c) => {
    const w = s * 0.86, h = s * 0.6, x = cx - w / 2, y = cy - h / 2 - s * 0.06
    return rect(x, y, w, h, h * 0.3, "none", `stroke="${c}" stroke-width="${s * 0.07}"`) +
      `<path d="M${x + w * 0.22} ${y + h} L ${x + w * 0.16} ${y + h + s * 0.2} L ${x + w * 0.42} ${y + h}" stroke="${c}" stroke-width="${s * 0.07}" fill="none" stroke-linejoin="round"/>` +
      bar(x + w * 0.2, y + h * 0.36, w * 0.6, c, s * 0.07) + bar(x + w * 0.2, y + h * 0.58, w * 0.38, c, s * 0.07)
  },
  inbox: (cx, cy, s, c) => {
    const w = s * 0.86, h = s * 0.66, x = cx - w / 2, y = cy - h / 2
    return rect(x, y, w, h, s * 0.1, "none", `stroke="${c}" stroke-width="${s * 0.07}"`) +
      `<path d="M${x} ${y + h * 0.58} H ${x + w * 0.3} L ${x + w * 0.38} ${y + h * 0.75} H ${x + w * 0.62} L ${x + w * 0.7} ${y + h * 0.58} H ${x + w}" stroke="${c}" stroke-width="${s * 0.07}" fill="none" stroke-linejoin="round"/>`
  },
  tick: (cx, cy, s, c) =>
    `<path d="M${cx - s * 0.3} ${cy + s * 0.02} l${s * 0.2} ${s * 0.2} l${s * 0.4} ${-s * 0.42}" stroke="${c}" stroke-width="${s * 0.1}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  doc: (cx, cy, s, c) => {
    const w = s * 0.62, h = s * 0.8, x = cx - w / 2, y = cy - h / 2
    return `<path d="M${x} ${y + s * 0.08} Q${x} ${y} ${x + s * 0.08} ${y} H${x + w * 0.66} L${x + w} ${y + h * 0.26} V${y + h - s * 0.08} Q${x + w} ${y + h} ${x + w - s * 0.08} ${y + h} H${x + s * 0.08} Q${x} ${y + h} ${x} ${y + h - s * 0.08} Z" stroke="${c}" stroke-width="${s * 0.07}" fill="none" stroke-linejoin="round"/>` +
      bar(x + w * 0.2, y + h * 0.46, w * 0.6, c, s * 0.06) + bar(x + w * 0.2, y + h * 0.66, w * 0.42, c, s * 0.06)
  },
  envelope: (cx, cy, s, c) => {
    const w = s * 0.82, h = w * 0.68, x = cx - w / 2, y = cy - h / 2
    return rect(x, y, w, h, w * 0.1, "none", `stroke="${c}" stroke-width="${s * 0.07}"`) +
      `<path d="M${x + w * 0.12} ${y + h * 0.22} L${cx} ${y + h * 0.56} L${x + w * 0.88} ${y + h * 0.22}" stroke="${c}" stroke-width="${s * 0.07}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  lock: (cx, cy, s, c) => {
    const w = s * 0.62, h = s * 0.46, x = cx - w / 2, y = cy - s * 0.06
    return `<path d="M${cx - w * 0.3} ${y} V${y - s * 0.14} a${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.6} 0 V${y}" stroke="${c}" stroke-width="${s * 0.08}" fill="none"/>` +
      rect(x, y, w, h, s * 0.08, c) + `<circle cx="${cx}" cy="${y + h * 0.45}" r="${s * 0.06}" fill="${c === C.ink ? "#fff" : C.ink}"/>`
  },
  alert: (cx, cy, s, c) =>
    `<path d="M${cx} ${cy - s * 0.38} L${cx + s * 0.42} ${cy + s * 0.34} H${cx - s * 0.42} Z" stroke="${c}" stroke-width="${s * 0.07}" fill="none" stroke-linejoin="round"/>` +
    rect(cx - s * 0.035, cy - s * 0.14, s * 0.07, s * 0.24, s * 0.035, c) +
    `<circle cx="${cx}" cy="${cy + s * 0.2}" r="${s * 0.045}" fill="${c}"/>`,
}

/** A row of numbered steps: circles with icons, joined by a dotted line, with a card under each. */
const steps = (items, { w = 1000, top = 0 } = {}) => {
  const n = items.length, gap = w / n, cy = top + 80
  let s = `<path d="M${gap / 2} ${cy} H ${w - gap / 2}" stroke="${C.grey}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`
  items.forEach(([ic, title, sub, on], i) => {
    const cx = gap / 2 + i * gap
    s += `<circle cx="${cx}" cy="${cy}" r="66" fill="${on ? C.ink : "#fff"}" ${on ? "" : `stroke="${C.ink}" stroke-width="3"`}/>`
    s += icon[ic](cx, cy, 70, on ? "#fff" : C.ink)
    const cw = gap - 24
    s += card(cx - cw / 2, cy + 120, cw, 168, 20)
    s += label(cx, cy + 166, String(i + 1).padStart(2, "0"), C.muted, 16, "middle")
    s += label(cx, cy + 200, title, C.ink, 18, "middle")
    s += text(cx, cy + 240, sub, { size: 19, fill: C.muted, anchor: "middle" })
  })
  return s
}

/* ── scenes ─────────────────────────────────────────── */
const scenes = {
  /* Missed calls ---------------------------------------------------------- */

  /** HBR 2011: how 2,241 US companies answered a test enquiry. 1000×560 */
  replySpeed: { w: 1000, h: 560, draw: () => {
    let s = card(0, 0, 1000, 560, 26)
    s += label(52, 72, "TEST ENQUIRIES TO 2,241 US COMPANIES") + label(948, 72, "HBR, 2011", C.muted, 18, "end")
    const x0 = 52, W = 896, segs = [[0.37, C.ink], [0.4, C.grey], [0.23, C.line]]
    s += `<clipPath id="rs"><rect x="${x0}" y="120" width="${W}" height="96" rx="20"/></clipPath><g clip-path="url(#rs)">`
    let x = x0
    segs.forEach(([f, c]) => { s += `<rect x="${x}" y="120" width="${W * f + 1}" height="96" fill="${c}"/>`; x += W * f })
    s += `</g>`
    ;[["REPLIED WITHIN AN HOUR", "37%", C.ink], ["REPLIED LATER", "40%", C.grey], ["NEVER REPLIED", "23%", C.line]].forEach(([t, n, c], i) => {
      const lx = 52 + i * 310
      s += rect(lx, 284, 22, 22, 6, c) + label(lx + 36, 302, t, C.ink, 17)
      s += text(lx, 384, n, { size: 64, weight: 600 })
    })
    s += `<path d="M52 446 H948" stroke="${C.line}" stroke-width="2"/>`
    s += label(52, 502, "SOONER IS BETTER. A DIRECTION, NOT A FORECAST.", C.muted, 17)
    return s
  } },

  /** The text a caller gets when the phone rings out. 1000×640 */
  textBack: { w: 1000, h: 640, draw: () => {
    let s = card(40, 0, 380, 640, 48) + rect(58, 18, 344, 604, 34, C.bg)
    s += rect(190, 32, 80, 16, 8, C.ink)
    // missed call row
    s += rect(80, 74, 300, 78, 18, "#fff") + `<circle cx="122" cy="113" r="24" fill="${C.ink}"/>` + icon.phone(122, 113, 30, "#fff")
    s += label(160, 106, "MISSED CALL", C.ink, 16) + label(160, 134, "2:14 PM", C.muted, 15)
    // outgoing text
    s += rect(108, 184, 272, 232, 24, C.ink) + `<path d="M350 414 L 378 440 L 340 416 Z" fill="${C.ink}"/>`
    s += text(132, 224, ["Hi, it's Sam from Sam's", "Plumbing. Sorry I missed", "you, I'm on a job. Text", "me what you need and I'll", "ring you back by 4pm."], { size: 19, fill: "#fff", lh: 1.5 })
    s += label(380, 462, "SENT 2:14 PM", C.muted, 14, "end")
    // reply
    s += rect(80, 490, 250, 92, 24, "#fff") + text(104, 528, ["Leaking hot water", "cylinder, Papanui"], { size: 19, lh: 1.45 })
    // what the caller gets
    s += card(520, 120, 460, 400, 26) + label(556, 176, "WHAT THE CALLER GETS")
    ;["A text within seconds", "A real number to reply to", "A call-back time you keep"].forEach((t, i) => {
      s += check(574, 232 + i * 70, 18) + text(608, 240 + i * 70, t, { size: 22 })
    })
    s += pill(556, 432, 250, 52, C.ink, "RING BACK BY 4 PM")
    return s
  } },

  /** The four-part setup, in order. 1000×420 */
  missedSetup: { w: 1000, h: 420, draw: () => steps([
    ["phone", "MISSED CALL", "The phone rings out", true],
    ["bubble", "TEXT IN SECONDS", ["They reply with", "what they need"]],
    ["inbox", "ON YOUR PHONE", ["Number, job and", "time, in one place"]],
    ["tick", "YOU RING BACK", ["When you said", "you would"]],
  ]) },

  /** Three risks to check before switching anything on. 1000×500 */
  callRisks: { w: 1000, h: 500, draw: () => {
    let s = ""
    ;[["alert", "WRONG ANSWERS", ["What an AI tells a", "caller counts as", "coming from you"]],
      ["lock", "PRIVACY", ["Callers should know", "what's recorded,", "and why"]],
      ["envelope", "SPAM LAW", ["Keep the text about", "their enquiry, not", "a promotion"]]].forEach(([ic, t, sub], i) => {
      const x = i * 350
      s += card(x, 0, 300, 500, 24)
      s += `<circle cx="${x + 76}" cy="96" r="44" fill="${i === 0 ? C.ink : "#fff"}" ${i === 0 ? "" : `stroke="${C.ink}" stroke-width="3"`}/>` + icon[ic](x + 76, 96, 56, i === 0 ? "#fff" : C.ink)
      s += label(x + 34, 200, t, C.ink, 18) + text(x + 34, 250, sub, { size: 22, fill: C.muted })
      s += bar(x + 34, 420, 150, C.line, 12) + bar(x + 34, 444, 100, C.line, 12)
    })
    return s
  } },

  /* First admin jobs ------------------------------------------------------ */

  /** Site notes, photos and a voice memo → a draft quote, prices checked. 1000×600 */
  quoteDraft: { w: 1000, h: 600, draw: () => {
    let s = ""
    // inputs
    s += card(0, 20, 300, 150) + label(30, 64, "SITE NOTES") + bar(30, 90, 210) + bar(30, 114, 170, C.line) + bar(30, 138, 120, C.line)
    s += card(0, 225, 300, 150) + label(30, 269, "PHOTOS")
    ;[0, 1, 2].forEach((i) => { s += rect(30 + i * 84, 290, 72, 60, 10, C.bg) + triangle(56 + i * 84, 314, 40, 32, C.grey) + triangle(78 + i * 84, 326, 30, 20, C.line) })
    s += card(0, 430, 300, 150) + label(30, 474, "VOICE MEMO") + label(270, 474, "0:42", C.muted, 16, "end")
    ;[18, 34, 26, 44, 30, 50, 22, 38, 28, 46, 20, 32, 24, 14].forEach((h, i) => { s += rect(30 + i * 17, 528 - h / 2, 9, h, 4.5, i < 6 ? C.ink : C.grey) })
    ;[95, 300, 505].forEach((y) => { s += curve(300, y, 404, 300) })
    s += `<circle cx="450" cy="300" r="52" fill="${C.ink}"/>` + label(450, 308, "AI", "#fff", 24, "middle")
    s += arrow(512, 300, 560, 300)
    // draft quote
    s += card(580, 0, 420, 600, 24) + label(612, 50, "DRAFT QUOTE") + bar(612, 76, 240, C.ink, 20)
    ;[200, 160, 220, 140].forEach((w, i) => {
      const y = 150 + i * 66
      s += bar(612, y, w, C.grey, 14) + bar(612, y + 24, w * 0.6, C.line, 10)
      s += rect(872, y - 8, 96, 40, 12, C.bg) + label(920, y + 18, "$ ···", C.ink, 16, "middle")
    })
    s += rect(860, 128, 120, 270, 18, "none", `stroke="${C.ink}" stroke-width="3" stroke-dasharray="10 10"`)
    s += label(980, 436, "CHECK EVERY PRICE", C.ink, 16, "end")
    s += outlinePill(612, 500, 130, 52, "EDIT") + pill(756, 500, 170, 52, C.ink, "APPROVE")
    return s
  } },

  /** Two layers: an honest holding reply now, your proper reply drafted for later. 1000×560 */
  twoLayers: { w: 1000, h: 560, draw: () => {
    let s = card(0, 40, 440, 480, 26)
    s += label(36, 96, "1 · STRAIGHT AWAY", C.ink) + text(36, 136, "An honest holding reply", { size: 22, fill: C.muted })
    s += rect(36, 176, 368, 170, 24, C.ink) + `<path d="M370 344 L 400 372 L 356 346 Z" fill="${C.ink}"/>`
    s += text(62, 220, ["Sorry I missed you, I'm on a", "job. I'll call you back after", "3pm, or reply with what", "you need."], { size: 20, fill: "#fff", lh: 1.45 })
    s += label(36, 430, "SENT AUTOMATICALLY", C.muted, 16) + check(392, 424, 20)
    s += arrow(456, 280, 512, 280)
    s += card(528, 0, 472, 560, 26)
    s += label(564, 56, "2 · WHEN YOU SIT DOWN", C.ink) + text(564, 96, "Your proper reply, drafted", { size: 22, fill: C.muted })
    s += rect(564, 130, 400, 230, 18, C.bg) + label(592, 172, "DRAFT REPLY") + bar(592, 198, 300, C.ink, 16) + bar(592, 230, 330) + bar(592, 258, 290) + bar(592, 286, 320) + bar(592, 314, 200, C.line)
    s += outlinePill(564, 400, 140, 56, "EDIT", 18) + pill(720, 400, 200, 56, C.ink, "APPROVE", "#fff", 18)
    s += cursor(880, 432)
    return s
  } },

  /** A quote goes out, reminders follow, and stop when it's accepted. 1000×420 */
  followUps: { w: 1000, h: 420, draw: () => steps([
    ["doc", "QUOTE SENT", ["Your price, your", "wording"], true],
    ["envelope", "AFTER 7 DAYS", ["A polite nudge,", "sent for you"]],
    ["envelope", "AFTER 14 DAYS", ["One more, in the", "same tone"]],
    ["tick", "ACCEPTED", ["Reminders stop", "on their own"]],
  ]) },

  /** Your own material goes into a project, so drafts sound like you. 1000×600 */
  yourVoice: { w: 1000, h: 600, draw: () => {
    let s = ""
    ;["PAST QUOTES & EMAILS", "PRICE LIST", "HOW WE TALK", "FACTS NOT TO GUESS"].forEach((t, i) => {
      const y = 24 + i * 140
      s += card(0, y, 330, 112, 18) + icon.doc(46, y + 56, 52, C.ink) + label(84, y + 50, t, C.ink, 16) + bar(84, y + 70, 150, C.line, 12)
      s += curve(330, y + 56, 432, 300)
    })
    // project folder
    s += `<path d="M432 198 Q432 184 446 184 H520 L540 206 H618 Q632 206 632 220 V398 Q632 412 618 412 H446 Q432 412 432 398 Z" fill="${C.ink}"/>`
    s += label(532, 322, "PROJECT", "#fff", 18, "middle")
    s += arrow(650, 300, 700, 300)
    s += card(720, 110, 280, 380, 24) + label(752, 160, "DRAFT")
    s += bar(752, 188, 200, C.ink, 16) + bar(752, 222, 216) + bar(752, 248, 186) + bar(752, 274, 206) + bar(752, 300, 140, C.line)
    s += `<path d="M752 350 H968" stroke="${C.line}" stroke-width="2"/>`
    s += label(752, 410, "SOUNDS LIKE YOU", C.ink, 16) + check(940, 404, 22)
    return s
  } },

  /* Client info safe ------------------------------------------------------ */

  /** Personal plan vs business plan: who trains on your chats. 1000×560 */
  plans: { w: 1000, h: 560, draw: () => {
    let s = ""
    ;[["PERSONAL PLAN", ["Your chats can be used", "to train models"], true, "NOT FOR CLIENT FILES"],
      ["BUSINESS PLAN", ["Not used to train", "models by default"], false, "SAFER FOR CLIENT WORK"]].forEach(([t, sub, on, foot], i) => {
      const x = i * 540
      s += card(x, 0, 460, 560, 26) + label(x + 36, 60, t, C.ink, 19)
      s += rect(x + 36, 100, 388, 120, 18, C.bg) + text(x + 60, 144, sub, { size: 21 }) + toggle(x + 334, 140, on)
      s += label(x + 60, 206, on ? "TRAINING ON" : "TRAINING OFF", C.muted, 14)
      s += rect(x + 36, 252, 388, 170, 18, "#fff", `stroke="${C.line}" stroke-width="2"`)
      s += pill(x + 60, 276, 150, 38, C.bg, "CLIENT FILE", C.ink, 14) + bar(x + 60, 340, 300) + bar(x + 60, 366, 250) + bar(x + 60, 392, 180, C.line)
      s += (on ? cross(x + 58, 486, 22) : check(x + 58, 486, 22)) + label(x + 96, 492, foot, C.ink, 16)
    })
    return s
  } },

  /** The setting to turn off on a personal account. 1000×560 */
  settings: { w: 1000, h: 560, draw: () => {
    let s = card(100, 0, 800, 560, 26) + label(144, 62, "SETTINGS  ›  DATA CONTROLS")
    s += rect(124, 100, 752, 136, 18, C.bg)
    s += text(156, 156, "Use my chats to train models", { size: 24, weight: 600 }) + label(156, 196, "TURN THIS OFF", C.ink, 15)
    s += toggle(770, 148, false) + cursor(812, 176)
    s += text(156, 300, "Keep chat history", { size: 22 }) + label(156, 336, "STAYS AS IT IS", C.muted, 14) + toggle(770, 292, true)
    s += `<path d="M144 376 H856" stroke="${C.line}" stroke-width="2"/>`
    s += text(156, 432, "Temporary chat", { size: 22 }) + label(156, 468, "FOR A ONE-OFF SENSITIVE TASK", C.muted, 14)
    s += `<path d="M796 424 l14 14 l-14 14" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    return s
  } },

  /** The one-page rule for staff. 1000×640 */
  staffRule: { w: 1000, h: 640, draw: () => {
    let s = card(80, 0, 840, 640, 26) + label(124, 62, "AI RULE FOR STAFF", C.ink, 19) + label(876, 62, "1 PAGE", C.muted, 18, "end")
    s += label(124, 120, "NEVER PASTE")
    ;["Bank or card details", "IRD numbers", "Passwords or logins", "Health information", "Anything about children", "Client confidences"].forEach((t, i) => {
      const x = 124 + (i % 2) * 380, y = 146 + Math.floor(i / 2) * 72
      s += rect(x, y, 360, 56, 16, C.bg) + cross(x + 30, y + 28, 15, "#fff") + text(x + 56, y + 36, t, { size: 19 })
    })
    s += `<path d="M124 384 H876" stroke="${C.line}" stroke-width="2"/>`
    ;["Use the business account only", "Take names out: “Client A, a builder”", "A person approves before it goes"].forEach((t, i) => {
      s += check(142, 430 + i * 64, 18) + text(176, 438 + i * 64, t, { size: 21 })
    })
    return s
  } },

  /** A short checklist for whoever approves the draft. 1000×560 */
  reviewChecklist: { w: 1000, h: 560, draw: () => {
    let s = card(0, 80, 400, 400, 24) + label(32, 132, "REPLY DRAFTED BY AI")
    s += bar(32, 164, 300, C.ink, 16) + bar(32, 200, 330) + bar(32, 228, 290) + bar(32, 256, 320) + bar(32, 284, 240) + bar(32, 312, 300) + bar(32, 340, 180, C.line)
    s += rect(32, 390, 150, 46, 23, C.bg) + label(107, 419, "NOT SENT YET", C.ink, 14, "middle")
    s += arrow(416, 280, 462, 280)
    s += card(480, 0, 520, 560, 26) + label(516, 58, "BEFORE YOU APPROVE", C.ink, 19)
    ;[["Names, numbers, dates", "and prices are right"], ["Promises nothing we", "haven't agreed to"], ["No client info that", "shouldn't be there"], ["Sounds like us"]].forEach((t, i) => {
      const y = 100 + i * 92
      s += box(516, y, 34, true) + text(570, y + 24, t, { size: 21, lh: 1.3 })
    })
    s += pill(516, 474, 200, 56, C.ink, "APPROVE", "#fff", 18) + cursor(676, 506)
    return s
  } },
}

/* ── render ─────────────────────────────────────────── */
// [file, scene, safe-area fraction of width, of height]
const W = 1600, H = 1000
const outputs = [
  ["missed-calls-reply-speed", "replySpeed", 0.84, 0.8],
  ["missed-calls-text-back", "textBack", 0.84, 0.84],
  ["missed-calls-risks", "callRisks", 0.84, 0.8],
  ["missed-calls-setup", "missedSetup", 0.86, 0.7],
  ["first-jobs-quote-draft", "quoteDraft", 0.84, 0.82],
  ["first-jobs-two-layers", "twoLayers", 0.84, 0.82],
  ["first-jobs-follow-ups", "followUps", 0.86, 0.7],
  ["first-jobs-your-voice", "yourVoice", 0.84, 0.82],
  ["client-info-plans", "plans", 0.84, 0.82],
  ["client-info-settings", "settings", 0.84, 0.82],
  ["client-info-staff-rule", "staffRule", 0.84, 0.84],
  ["client-info-review-checklist", "reviewChecklist", 0.84, 0.82],
]

function svg(sceneKey, fw, fh) {
  const sc = scenes[sceneKey]
  const k = Math.min((W * fw) / sc.w, (H * fh) / sc.h)
  const tx = (W - sc.w * k) / 2, ty = (H - sc.h * k) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000" flood-opacity="0.06"/></filter></defs>
  <rect width="100%" height="100%" fill="${C.bg}"/>
  <g transform="translate(${tx} ${ty}) scale(${k})">${sc.draw()}</g></svg>`
}

const only = process.argv[2]
// SVG_DIR=some/dir writes the SVGs there instead of rendering (for machines without Chromium).
if (process.env.SVG_DIR) {
  const { writeFileSync } = await import("node:fs")
  mkdirSync(process.env.SVG_DIR, { recursive: true })
  for (const [name, key, fw, fh] of outputs) {
    if (only && !name.startsWith(only)) continue
    writeFileSync(join(process.env.SVG_DIR, `${name}.svg`), svg(key, fw, fh))
  }
  process.exit(0)
}
const browser = await chromium.launch()
const page = await browser.newPage()
await page.setViewportSize({ width: W, height: H })
for (const [name, key, fw, fh] of outputs) {
  if (only && !name.startsWith(only)) continue
  await page.setContent(`<!doctype html><html><head>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=DM+Mono:wght@500&display=swap" rel="stylesheet">
    <style>html,body{margin:0}</style></head><body>${svg(key, fw, fh)}</body></html>`, { waitUntil: "domcontentloaded" })
  await Promise.race([page.evaluate(() => document.fonts.ready), new Promise((r) => setTimeout(r, 4000))])
  await page.screenshot({ path: join(OUT, `${name}.png`), clip: { x: 0, y: 0, width: W, height: H } })
  console.log("rendered", name)
}
await browser.close()
