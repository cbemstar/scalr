/**
 * The welcome email every new Scalr client gets, laid out like a page of scalr.co.nz and built from
 * the site's own tokens (src/app/globals.css) and fonts (src/app/v4/layout.tsx):
 * - Plus Jakarta Sans 500 for text, 600 for headings; DM Mono 500 uppercase for labels and
 *   buttons; Covered By Your Grace for the sticky-note captions. Loaded from Google Fonts where the
 *   inbox allows it (Apple Mail, iOS, Outlook for Mac, Samsung); Gmail and Outlook on Windows fall
 *   back to Helvetica / Arial and Menlo / Consolas.
 * - Ink #111212, page #f5f5f5, white cards, muted #636363, note #fdebb4 with band #f9dc92, and the
 *   hero's navy glow (#4a5f86) as a background image over ink.
 *
 * One template for every client and service: the hero, their check-up (once it's published), what
 * Karan needs from them, what's included, who they work with, and the wordmark. Every section
 * shares one column (8px page inset, 16px section sides, 28px card padding) and one spacing step
 * (56px between sections). Cards in a row are cells of one table row, so they share a height.
 *
 * Email-safe: table layout, inline styles and bgcolor attributes. Where an inbox drops rounded
 * corners or the hero background, it falls back to square cards and plain ink.
 */
import { siteConfig } from "@/config/site"
import { v4Contact } from "@/content/v4/site"
import { nzd, SERVICE_PRESETS, serviceOf, type AdsClient, type FindingStatus } from "@/lib/v4/clients"
import { esc, firstName } from "@/lib/v4/renders"

const ASSETS = `${siteConfig.url.replace(/\/$/, "")}/v4/email`
const LOGO_WHITE = `${ASSETS}/scalr-logo-white.png`
const WORDMARK = `${ASSETS}/scalr-wordmark.png`
const HERO_BG = `${ASSETS}/hero-glow.jpg`
const PHOTO = `${ASSETS}/karan.jpg`

export const WELCOME_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=DM+Mono:wght@500&family=Covered+By+Your+Grace&display=swap"

/* The site's tokens. */
const INK = "#111212"
const PAGE = "#f5f5f5"
const SURFACE = "#ffffff"
const MUTED = "#636363"
const MUTED_DARK = "#9a9a9a"
const LINE = "#d9d9d9"
const LINE_DARK = "#2b2b2b"
const NOTE = "#fdebb4"
const NOTE_BAND = "#f9dc92"
const GREEN_BG = "#d6f5dd"
const GREEN = "#1f5a32"
const NAVY_BG = "#e8edf6"
const NAVY = "#4a5f86"
const SANS = "'Plus Jakarta Sans',Helvetica,Arial,sans-serif"
const MONO = "'DM Mono',Menlo,Consolas,monospace"
const HAND = "'Covered By Your Grace','Comic Sans MS',cursive"

/* One spacing scale. */
const SECTION_GAP = 56
const SIDE = 16
const CARD_PAD = 28

const STATUS: Record<FindingStatus, { label: string; bg: string; fg: string }> = {
  doing: { label: "Working on it", bg: NOTE, fg: INK },
  next: { label: "Up next", bg: PAGE, fg: MUTED },
  fixed: { label: "Fixed", bg: GREEN_BG, fg: GREEN },
  yours: { label: "Your step", bg: NAVY_BG, fg: NAVY },
}

/** A service name inside a sentence: "Google Ads management" keeps its capitals, "Website design" becomes "website design". */
const inSentence = (label: string) => (/^Google/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1))

/** First sentence of a paragraph. */
const firstSentence = (t: string) => (t.match(/^.*?[.!?](\s|$)/)?.[0] ?? t).trim()

/* ─── Type (the site's .sk-label, .sk-h2, .sk-body-l, .sk-body) ───── */

const labelStyle = (color: string, size = 13) =>
  `font-family:${MONO};font-size:${size}px;line-height:1.2;font-weight:500;letter-spacing:.02em;text-transform:uppercase;color:${color}`

const bodyStyle = (color: string, size = 16) => `font-family:${SANS};font-size:${size}px;line-height:1.45;font-weight:500;color:${color}`

const headStyle = (color: string, size: number, lh = 1.15) =>
  `font-family:${SANS};font-size:${size}px;line-height:${lh};font-weight:600;letter-spacing:-.02em;color:${color}`

/** The site's `[ LABEL ]`. */
const bracket = (text: string, color = INK) => `<p style="margin:0 0 20px;${labelStyle(color)}">[&nbsp;${esc(text)}&nbsp;]</p>`

/** The site's section heading, with its first-line indent. */
const heading = (text: string, color = INK) =>
  `<h2 class="h2" style="margin:0 0 16px;${headStyle(color, 32, 1.18)};text-indent:44px">${esc(text)}</h2>`

const lead = (text: string) => `<p style="margin:0 0 28px;${bodyStyle(INK, 18)}">${esc(text)}</p>`

/* ─── Layout ───────────────────────────────────────────── */

const gap = (px = SECTION_GAP) => `<tr><td style="height:${px}px;line-height:${px}px;font-size:0">&nbsp;</td></tr>`

/** A section on the page background, on the shared side margin. */
const section = (inner: string) => `<tr><td class="side" style="padding:0 ${SIDE}px">${inner}</td></tr>`

/** A rounded card: radius 24 for cards, 32 for the dark panels, like the site. */
const card = (inner: string, bg = SURFACE, pad = `${CARD_PAD}px`, radius = 24) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0"><tr><td class="pad" bgcolor="${bg}" style="background:${bg};border-radius:${radius}px;padding:${pad}">${inner}</td></tr></table>`

/** The site's Button/Fill: DM Mono label, radius 12, a small dot at the right. Full width of its cell. */
function button(href: string, text: string, kind: "light" | "outline") {
  const light = kind === "light"
  const fg = light ? INK : "#ffffff"
  const cell = light
    ? `bgcolor="${SURFACE}" style="background:${SURFACE};border-radius:12px"`
    : `style="border:1px solid #4d4e4e;border-radius:12px"`
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0"><tr><td ${cell}><a href="${esc(href)}" style="display:block;padding:18px 18px;${labelStyle(fg, 13)};white-space:nowrap;text-decoration:none"><span style="float:right">&#8226;</span>${esc(text)}</a></td></tr></table>`
}

/** One button at the site's button width (300px), full width on phones. */
const soloButton = (href: string, text: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn" style="width:300px;border-spacing:0"><tr><td>${button(href, text, "light")}</td></tr></table>`

/** Cells in one row (so they share a height), with a fixed gutter between them. Stacks on phones. */
function row(cells: string[], gutter = 12, cellStyle = "") {
  // Fixed layout: the gutters take their px and the cells split the rest equally.
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0;table-layout:fixed"><tr>${cells
    .map(
      (c, i) =>
        `${i ? `<td class="gut" style="width:${gutter}px;font-size:0;line-height:0">&nbsp;</td>` : ""}<td class="stack" valign="top" style="${cellStyle}">${c}</td>`
    )
    .join("")}</tr></table>`
}

const chip = (s: FindingStatus) =>
  `<span style="display:inline-block;padding:6px 10px;border-radius:8px;background:${STATUS[s].bg};${labelStyle(STATUS[s].fg, 11)};white-space:nowrap">${STATUS[s].label}</span>`

/* ─── Sections ──────────────────────────────────────────── */

/** 1. Hero: the homepage's dark card with the navy glow. */
function hero(c: AdsClient, dashboard: string, first: string) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const auditDone = Boolean(c.audit?.publishedAt)
  const eyebrow = [preset.label, c.client.business, `${nzd(c.fee)} a month`]
    .map((t) => `<span style="white-space:nowrap">${esc(t)}</span>`)
    .join(`<span style="color:#7a7a7a">&nbsp;&nbsp;&#8226;&nbsp;&nbsp;</span>`)
  const body = auditDone
    ? `Thanks for choosing Scalr. Your ${inSentence(preset.label)} starts now, and your account check-up is already done. Everything I find and change goes on your private dashboard.`
    : `Thanks for choosing Scalr. Your ${inSentence(preset.label)} starts now. Everything I do for you goes on your private dashboard, so you always know where things stand.`
  return `<tr><td class="hero" background="${HERO_BG}" bgcolor="${INK}" style="background-color:${INK};background-image:url('${HERO_BG}');background-position:right top;background-size:cover;background-repeat:no-repeat;border-radius:32px;padding:32px ${CARD_PAD}px ${CARD_PAD}px">
<a href="${esc(siteConfig.url)}" style="text-decoration:none"><img src="${LOGO_WHITE}" width="112" height="28" alt="Scalr" style="display:block;border:0;outline:none;width:112px;height:28px;${headStyle("#ffffff", 24, 1)}"></a>
<div style="height:120px;line-height:120px;font-size:0">&nbsp;</div>
<p style="margin:0 0 24px;${labelStyle("#bfbfbf", 12)}">${eyebrow}</p>
<h1 class="h1" style="margin:0 0 24px;${headStyle("#ffffff", 46, 1.04)};letter-spacing:-.035em">Welcome to Scalr, ${esc(first)}.</h1>
<p style="margin:0 0 32px;${bodyStyle("#cfcfcf", 18)}">${esc(body)}</p>
${row([button(dashboard, "Open your dashboard", "light"), button(v4Contact.mailto, "Reply to Karan", "outline")], 8)}
</td></tr>`
}

/** A sticky note: the band, the number and a handwritten caption, like the About section's notes. */
const note = (n: string, words: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0"><tr><td bgcolor="${NOTE_BAND}" style="background:${NOTE_BAND};border-radius:16px 16px 0 0;height:36px;line-height:36px;font-size:0">&nbsp;</td></tr><tr><td align="center" style="padding:20px 12px 24px;text-align:center"><p style="margin:0;${headStyle(INK, 44, 1)}">${esc(n)}</p><p style="margin:10px 0 0;font-family:${HAND};font-size:18px;line-height:1.25;color:${INK}">${esc(words)}</p></td></tr></table>`

/** 2. The check-up: the short version, three notes, and the first three fixes in one card. */
function checkup(c: AdsClient, dashboard: string) {
  const a = c.audit?.publishedAt ? c.audit : undefined
  if (!a) {
    return section(
      `${bracket("Your check-up")}${heading("First, I check what's working and what isn't.")}${lead(
        "Once that's done, what I find goes on your dashboard in plain English, with what I'm fixing first."
      ).replace("margin:0 0 28px", "margin:0")}`
    )
  }
  const fixing = a.findings.filter((f) => f.status !== "yours").length
  const yours = a.findings.filter((f) => f.status === "yours").length
  const notes = row(
    [
      note(String(a.wins.length), "already going well"),
      note(String(fixing), fixing === 1 ? "fix I'm making" : "fixes I'm making"),
      note(String(yours), yours === 1 ? "step for you" : "steps for you"),
    ],
    12,
    `background:${NOTE};border-radius:16px`
  ).replace(/<td class="stack" valign="top" style="/g, `<td class="stack note" bgcolor="${NOTE}" valign="top" style="`)

  const top = a.findings.slice(0, 3)
  const list = top
    .map(
      (f, i) =>
        `<tr><td style="padding:20px 0;${i ? `border-top:1px solid ${LINE};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0"><tr><td valign="top" style="${headStyle(INK, 17, 1.3)};letter-spacing:-.01em;padding-right:12px">${esc(f.title)}</td><td valign="top" align="right" style="width:1%;white-space:nowrap">${chip(f.status)}</td></tr></table><p style="margin:6px 0 0;${bodyStyle(MUTED, 15)}">${esc(f.meaning)}</p></td></tr>`
    )
    .join("")
  const fixes = card(
    `<p style="margin:0;${labelStyle(MUTED, 12)}">First on the list</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0;margin:4px 0 0">${list}</table><p style="margin:4px 0 0;padding-top:20px;border-top:1px solid ${LINE};${labelStyle(INK, 12)}"><a href="${esc(dashboard)}" style="color:${INK};text-decoration:none">See all ${a.findings.length} on your dashboard&nbsp;&nbsp;&#8226;</a></p>`
  )
  return section(
    `${bracket("Your check-up")}${heading("It's done. Here's the short version.")}${lead(firstSentence(a.summary))}${notes}<div style="height:12px;line-height:12px;font-size:0">&nbsp;</div>${fixes}`
  )
}

/** 3. What Karan needs first, on an ink card. */
function needs(c: AdsClient) {
  if (!c.welcomeNote) return ""
  return section(
    card(
      `<p style="margin:0 0 20px;${labelStyle(MUTED_DARK)}">[&nbsp;What I need from you&nbsp;]</p><p style="margin:0 0 28px;${headStyle("#ffffff", 20, 1.4)};letter-spacing:-.01em">${esc(c.welcomeNote)}</p>${soloButton(v4Contact.mailto, "Reply to this email")}`,
      INK
    )
  )
}

/** 4. What the fee covers, one card with a tick per line. */
function included(c: AdsClient) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const rows = c.scope
    .map(
      (line, i) =>
        `<tr><td valign="top" style="width:36px;padding:16px 0;${i ? `border-top:1px solid ${LINE};` : ""}"><span style="display:inline-block;width:22px;height:22px;border-radius:11px;background:${INK};color:#ffffff;font-family:${SANS};font-size:12px;line-height:22px;font-weight:700;text-align:center">&#10003;</span></td><td valign="top" style="padding:16px 0;${i ? `border-top:1px solid ${LINE};` : ""}${bodyStyle(INK, 16)}">${esc(line)}</td></tr>`
    )
    .join("")
  return section(
    `${bracket("What's included")}${heading(`What your ${nzd(c.fee)} a month covers.`)}${card(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0">${rows}</table>${
        preset.aside
          ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0;margin:12px 0 0"><tr><td bgcolor="${PAGE}" style="background:${PAGE};border-radius:12px;padding:14px 16px;${bodyStyle(MUTED, 14)}">${esc(preset.aside)}</td></tr></table>`
          : ""
      }`,
      SURFACE,
      `8px ${CARD_PAD}px ${CARD_PAD}px`
    )}`
  )
}

/** 5. Who they work with and how they'll hear from Karan, like the homepage's founder block. */
function founder(c: AdsClient, dashboard: string) {
  const stats: [string, string, string][] = [
    ["1", "Point of contact", "You deal with me directly"],
    c.weeklyEmails ? ["Mon", "Weekly update", "A short email when there's news"] : ["Any time", "Your dashboard", "Every change, whenever you look"],
    ["1", "Monthly report", "In plain English"],
  ]
  const rows = stats
    .map(
      ([big, k, v], i) =>
        `<tr><td valign="top" style="width:96px;padding:18px 0;${i ? `border-top:1px solid ${LINE_DARK};` : ""}${headStyle("#ffffff", 30, 1)}">${esc(big)}</td><td valign="top" style="padding:18px 0;${i ? `border-top:1px solid ${LINE_DARK};` : ""}"><p style="margin:0;${headStyle("#ffffff", 16, 1.35)};letter-spacing:0">${esc(k)}</p><p style="margin:2px 0 0;${bodyStyle(MUTED_DARK, 14)}">${esc(v)}</p></td></tr>`
    )
    .join("")
  return section(
    card(
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="padding:0 14px 0 0"><img src="${PHOTO}" width="52" height="52" alt="Karan" style="display:block;border:0;width:52px;height:52px;border-radius:12px"></td><td valign="middle"><p style="margin:0;${labelStyle(MUTED_DARK, 12)}">Who you'll work with</p><p style="margin:6px 0 0;${headStyle("#ffffff", 17, 1.3)};letter-spacing:0">Karan, founder of Scalr</p></td></tr></table>
<h2 class="h2" style="margin:32px 0 12px;${headStyle("#ffffff", 30, 1.18)}">I'm looking forward to working with you.</h2>
<p style="margin:0 0 16px;${bodyStyle(MUTED_DARK, 16)}">Any questions, reply to this email or call <a href="${v4Contact.tel}" style="color:#ffffff;text-decoration:none">${esc(v4Contact.phone)}</a>. It comes straight to me.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0;margin:0 0 28px">${rows}</table>
${soloButton(dashboard, "Open your dashboard")}`,
      INK,
      `32px ${CARD_PAD}px`,
      32
    )
  )
}

/** 6. The giant wordmark and the small print. */
function footer() {
  return section(
    `<img src="${WORDMARK}" width="536" alt="Scalr" style="display:block;border:0;width:100%;max-width:536px;height:auto;${headStyle(INK, 64, 1)}"><p style="margin:24px 0 0;${labelStyle(MUTED, 11)}">Scalr&nbsp;&nbsp;&#8226;&nbsp;&nbsp;${esc(v4Contact.location)}&nbsp;&nbsp;&#8226;&nbsp;&nbsp;<a href="${esc(siteConfig.url)}" style="color:${MUTED};text-decoration:none">scalr.co.nz</a></p><p style="margin:8px 0 0;${bodyStyle(MUTED, 13)}">Keep this email to open your dashboard any time.</p>`
  )
}

export type WelcomeParts = { subject: string; preheader: string; html: string; text: string }

/** Builds the welcome email for any client. `dashboard` is their private dashboard link. */
export function buildWelcomeEmail(c: AdsClient, dashboard: string): WelcomeParts {
  const first = firstName(c.client.name)
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const subject = `Welcome to Scalr, ${first}`
  const a = c.audit
  const auditDone = Boolean(a?.publishedAt)
  const preheader = auditDone
    ? `Your ${inSentence(preset.label)} starts now, and your check-up is already on your dashboard.`
    : `Your ${inSentence(preset.label)} starts now. Here's what's included and what happens next.`

  const sections = [hero(c, dashboard, first), checkup(c, dashboard), needs(c), included(c), founder(c, dashboard), footer()].filter(Boolean)
  const rows = sections.join(`\n${gap()}\n`)

  const html = `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title>
<link rel="stylesheet" href="${WELCOME_FONTS_URL}">
<style>
@media (max-width:540px){
.hero{padding:24px 20px!important;border-radius:24px!important}
.h1{font-size:36px!important}
.h2{font-size:27px!important;text-indent:0!important}
.pad{padding:22px!important}
.side{padding:0 4px!important}
.btn{width:100%!important}
.stack{display:block!important;width:100%!important}
.gut{display:block!important;width:100%!important;height:8px!important}
}
</style>
<!--[if mso]><style>*{font-family:Arial,sans-serif!important}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background:${PAGE}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAGE}" style="background:${PAGE}"><tr><td align="center" style="padding:8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-spacing:0;max-width:600px">
${rows}
${gap(32)}
</table></td></tr></table></body></html>`

  const text = [
    `Hi ${first},`,
    `Thanks for choosing Scalr. Your ${inSentence(preset.label)} for ${c.client.business} starts now.`,
    `Your dashboard: ${dashboard}`,
    auditDone && a
      ? `Your check-up is done. ${firstSentence(a.summary)}\nFirst on the list:\n${a.findings
          .slice(0, 3)
          .map((f) => `- ${f.title} (${STATUS[f.status].label})`)
          .join("\n")}`
      : `First, I'll check what's working and what isn't, and put what I find on your dashboard.`,
    c.welcomeNote ? `What I need from you: ${c.welcomeNote}` : "",
    `What your ${nzd(c.fee)} a month covers:\n${c.scope.map((s) => `- ${s}`).join("\n")}`,
    preset.aside,
    `Every change I make goes on your dashboard${c.weeklyEmails ? ", and I'll email you a short update on Mondays when there's news" : ""}. Keep this email to open it any time.`,
    `Any questions, reply to this email or call ${v4Contact.phone}.`,
    `Karan\nScalr\n${v4Contact.email}`,
  ]
    .filter(Boolean)
    .join("\n\n")

  return { subject, preheader, html, text }
}
