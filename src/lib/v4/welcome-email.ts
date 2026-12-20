/**
 * The welcome email every new Scalr client gets, laid out like a page of scalr.co.nz: the dark hero
 * card with the navy glow, mono `[ LABEL ]` section heads, big indented headings, white rounded
 * cards, sticky-note numbers, the founder block and the giant wordmark. One template for every
 * service, filled in from the client's record: their service, fee, where things stand, their
 * check-up if it's done, what Karan needs from them and what's included.
 *
 * Email-safe: table layout, inline styles and bgcolor attributes so it holds up in Gmail, Outlook
 * and Apple Mail. Where an inbox drops rounded corners or the hero background, it falls back to
 * plain ink and square cards. One media query stacks the two-up rows on phones.
 */
import { siteConfig } from "@/config/site"
import { v4Contact } from "@/content/v4/site"
import {
  CLIENT_STAGES,
  dayLabel,
  nzd,
  SERVICE_PRESETS,
  serviceOf,
  type AdsClient,
  type FindingStatus,
} from "@/lib/v4/clients"
import { esc, firstName } from "@/lib/v4/renders"

const ASSETS = `${siteConfig.url.replace(/\/$/, "")}/v4/email`
const LOGO_WHITE = `${ASSETS}/scalr-logo-white.png`
const WORDMARK = `${ASSETS}/scalr-wordmark.png`
const HERO_BG = `${ASSETS}/hero-glow.jpg`
const PHOTO = `${ASSETS}/karan.jpg`

/* The site's tokens (src/app/globals.css). */
const INK = "#111212"
const PAGE = "#f5f5f5"
const SURFACE = "#ffffff"
const MUTED = "#636363"
const MUTED_DARK = "#9a9a9a"
const LINE = "#e6e6e6"
const LINE_DARK = "#2a2b2b"
const NOTE = "#fdebb4"
const NOTE_BAND = "#f9dc92"
const GREEN_BG = "#d6f5dd"
const GREEN = "#1f5a32"
const NAVY_BG = "#e8edf6"
const NAVY = "#4a5f86"
const SANS = "'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "'DM Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"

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

/** The site's mono uppercase label style. */
const mono = (color = MUTED, size = 12) =>
  `font:500 ${size}px/1.3 ${MONO};letter-spacing:.04em;text-transform:uppercase;color:${color}`

/** The site's `[ LABEL ]`. */
const bracket = (text: string, color = INK) => `<p style="margin:0 0 18px;${mono(color, 13)}">[&nbsp;${esc(text)}&nbsp;]</p>`

/** The site's section heading: big, tight, with a first-line indent. */
const heading = (text: string) =>
  `<h2 class="h2" style="margin:0 0 16px;font:600 32px/1.18 ${SANS};letter-spacing:-.02em;color:${INK};text-indent:40px">${esc(text)}</h2>`

const lead = (text: string) => `<p style="margin:0 0 24px;font:500 17px/1.5 ${SANS};color:${INK}">${esc(text)}</p>`

/** Spacing between sections, like the site's section padding. */
const gap = (px: number) => `<tr><td style="height:${px}px;line-height:${px}px;font-size:0">&nbsp;</td></tr>`

/** A section on the page background. */
const section = (inner: string) => `<tr><td class="side" style="padding:0 12px">${inner}</td></tr>`

/** A rounded card (radius 24 by default, like the site's big cards). */
const card = (inner: string, bg = SURFACE, pad = "28px", radius = 24) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${bg}" style="background:${bg};border-radius:${radius}px"><tr><td class="pad" style="padding:${pad}">${inner}</td></tr></table>`

/**
 * The site's Button/Fill: mono uppercase label, radius 12, a dot at the right.
 * `light` is the white button on dark, `outline` the hero's second button.
 */
function button(href: string, text: string, kind: "dark" | "light" | "outline", width = 260) {
  const bg = kind === "dark" ? INK : kind === "light" ? SURFACE : "transparent"
  const fg = kind === "light" ? INK : "#ffffff"
  const border = kind === "outline" ? "border:1px solid #4a4b4b;" : ""
  return `<table role="presentation" cellpadding="0" cellspacing="0" class="btn" style="width:${width}px"><tr><td ${kind === "outline" ? "" : `bgcolor="${bg}" `}style="background:${bg};${border}border-radius:12px"><a href="${esc(href)}" style="display:block;padding:17px 16px;${mono(fg, 13)};text-decoration:none"><span style="float:right;color:${fg}">&#8226;</span>${esc(text)}</a></td></tr></table>`
}

/** Two cells side by side that stack on phones. */
const twoUp = (left: string, right: string, gutter = 12) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="stack" valign="top" style="width:50%;padding:0 ${gutter / 2}px ${gutter}px 0">${left}</td><td class="stack" valign="top" style="width:50%;padding:0 0 ${gutter}px ${gutter / 2}px">${right}</td></tr></table>`

const chip = (s: FindingStatus) =>
  `<span style="display:inline-block;padding:5px 10px;border-radius:8px;background:${STATUS[s].bg};${mono(STATUS[s].fg, 11)};white-space:nowrap">${STATUS[s].label}</span>`

/* ─── Sections ──────────────────────────────────────────── */

/** 1. The hero: dark card with the navy glow, eyebrow, h1, lead, two buttons and the white start card. */
function hero(c: AdsClient, dashboard: string, first: string) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const auditDone = Boolean(c.audit?.publishedAt)
  const eyebrow = [preset.label, c.client.business, `${nzd(c.fee)} a month`]
    .map((t) => `<span style="white-space:nowrap">${esc(t)}</span>`)
    .join(`<span style="color:#6f6f6f">&nbsp;&nbsp;&#8226;&nbsp;&nbsp;</span>`)
  const body = auditDone
    ? `Thanks for choosing Scalr. Your ${inSentence(preset.label)} starts now, and I've already finished checking your account. Everything I find and change goes on your private dashboard.`
    : `Thanks for choosing Scalr. Your ${inSentence(preset.label)} starts now. Everything I do for you goes on your private dashboard, so you always know where things stand.`
  const [day, month] = dayLabel(c.startDate).split(" ")
  const startCard = card(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td valign="top"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="${PAGE}" style="background:${PAGE};border-radius:8px;width:52px;height:52px;text-align:center"><p style="margin:0;font:600 20px/1 ${SANS};letter-spacing:-.02em;color:${INK}">${esc(day ?? "")}</p><p style="margin:3px 0 0;${mono(INK, 10)}">${esc(month ?? "")}</p></td></tr></table></td><td valign="top" align="right" style="font:700 14px/1 ${SANS};color:${INK}">&#8226;</td></tr></table><p style="margin:18px 0 0;font:500 15px/1.4 ${SANS};color:${MUTED}">${auditDone ? "Your check-up is ready" : "Your service has started"}</p><p style="margin:2px 0 0;font:500 16px/1.4 ${SANS};color:${INK}">${auditDone ? "See what I found on your dashboard" : `${esc(preset.label)} for ${esc(c.client.business)}`}</p>`,
    SURFACE,
    "16px",
    16
  )
  return `<tr><td class="hero" background="${HERO_BG}" bgcolor="${INK}" style="background:${INK} url('${HERO_BG}') right top / cover no-repeat;border-radius:32px;padding:32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td><a href="${esc(siteConfig.url)}" style="text-decoration:none"><img src="${LOGO_WHITE}" width="120" height="30" alt="Scalr" style="display:block;border:0;outline:none;width:120px;height:30px;font:400 26px/1 ${SANS};color:#ffffff"></a></td><td align="right" style="${mono("#c9c9c9", 12)}">Welcome pack</td></tr>
<tr><td colspan="2" style="height:96px;line-height:96px;font-size:0">&nbsp;</td></tr>
<tr><td colspan="2"><p style="margin:0 0 22px;${mono("#bfbfbf", 12)}">${eyebrow}</p>
<h1 class="h1" style="margin:0 0 22px;font:600 48px/1.02 ${SANS};letter-spacing:-.035em;color:#ffffff">Welcome to Scalr, ${esc(first)}.</h1>
<p style="margin:0 0 30px;max-width:460px;font:500 17px/1.45 ${SANS};color:#d3d3d3">${esc(body)}</p>
${twoUp(button(dashboard, "Open your dashboard", "light", 250), button(v4Contact.mailto, "Reply to Karan", "outline", 250), 10)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0 0"><tr><td class="stack" style="width:50%"></td><td class="stack" style="width:50%">${startCard}</td></tr></table>
</td></tr></table></td></tr>`
}

/** A sticky-note number, like the About section's notes. */
const note = (n: string, words: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="${NOTE_BAND}" style="background:${NOTE_BAND};border-radius:14px 14px 0 0;height:30px;line-height:30px;font-size:0">&nbsp;</td></tr><tr><td bgcolor="${NOTE}" align="center" style="background:${NOTE};border-radius:0 0 14px 14px;padding:18px 10px 22px"><p style="margin:0;font:600 40px/1 ${SANS};letter-spacing:-.03em;color:${INK}">${esc(n)}</p><p style="margin:10px 0 0;font:500 14px/1.35 ${SANS};color:${INK}">${esc(words)}</p></td></tr></table>`

/** 2. Where things stand: the check-up in short, with three notes (or what comes first, before it's done). */
function standing(c: AdsClient) {
  const a = c.audit?.publishedAt ? c.audit : undefined
  if (!a) {
    const at = Math.max(0, CLIENT_STAGES.findIndex((s) => s.id === c.stage))
    return section(
      `${bracket("Where things stand")}${heading("First up, I check what's working and what isn't.")}${lead(
        `${CLIENT_STAGES[at].detail}. Once that's done, what I find goes on your dashboard in plain English, with what I'm fixing first.`
      )}`
    )
  }
  const fixing = a.findings.filter((f) => f.status !== "yours").length
  const yours = a.findings.filter((f) => f.status === "yours").length
  const notes = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${(
    [
      [String(a.wins.length), "things already going well"],
      [String(fixing), "fixes I'm making"],
      [String(yours), yours === 1 ? "step for you" : "steps for you"],
    ] as const
  )
    .map(([n, w], i) => `<td class="stack" valign="top" style="width:33%;padding:0 ${i < 2 ? 10 : 0}px 10px 0">${note(n, w)}</td>`)
    .join("")}</tr></table>`
  return section(`${bracket("Where things stand")}${heading("Your check-up is done. Here's the short version.")}${lead(firstSentence(a.summary))}${notes}`)
}

/** 3. The first three fixes, one card each. */
function firstFixes(c: AdsClient, dashboard: string) {
  const a = c.audit?.publishedAt ? c.audit : undefined
  if (!a?.findings.length) return ""
  const top = a.findings.slice(0, 3)
  const cards = top
    .map(
      (f, i) =>
        `${card(
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="${mono(MUTED, 12)}">${String(i + 1).padStart(2, "0")} / ${String(top.length).padStart(2, "0")}</td><td align="right">${chip(f.status)}</td></tr></table><h3 style="margin:16px 0 8px;font:600 20px/1.25 ${SANS};letter-spacing:-.01em;color:${INK}">${esc(f.title)}</h3><p style="margin:0;font:500 15px/1.45 ${SANS};color:${MUTED}">${esc(f.meaning)}</p>`
        )}<div style="height:10px;line-height:10px;font-size:0">&nbsp;</div>`
    )
    .join("")
  return section(
    `${bracket("First on the list")}${cards}<p style="margin:8px 0 0;${mono(INK, 13)}"><a href="${esc(dashboard)}" style="color:${INK};text-decoration:underline">See all ${a.findings.length} on your dashboard</a> &rarr;</p>`
  )
}

/** 4. What Karan needs, on a dark card so it stands out. */
function needs(c: AdsClient) {
  if (!c.welcomeNote) return ""
  return section(
    card(
      `<p style="margin:0 0 18px;${mono(MUTED_DARK, 13)}">[&nbsp;What I need from you&nbsp;]</p><p style="margin:0 0 26px;font:600 22px/1.35 ${SANS};letter-spacing:-.01em;color:#ffffff">${esc(c.welcomeNote)}</p>${button(v4Contact.mailto, "Reply to this email", "light", 250)}`,
      INK,
      "30px"
    )
  )
}

/** 5. What the fee covers: numbered rows in one card, like the service cards' lists. */
function included(c: AdsClient) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const rows = c.scope
    .map(
      (line, i) =>
        `<tr><td valign="top" style="width:54px;padding:14px 0;${i ? `border-top:1px solid ${LINE};` : ""}${mono(MUTED, 12)}">${String(i + 1).padStart(2, "0")}</td><td valign="top" style="padding:13px 0;${i ? `border-top:1px solid ${LINE};` : ""}font:500 15px/1.45 ${SANS};color:${INK}">${esc(line)}</td></tr>`
    )
    .join("")
  return section(
    `${bracket("What's included")}${heading(`What your ${nzd(c.fee)} a month covers.`)}${card(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>${
        preset.aside
          ? `<p style="margin:14px 0 0;padding:14px 16px;border-radius:12px;background:${PAGE};font:500 14px/1.45 ${SANS};color:${MUTED}">${esc(preset.aside)}</p>`
          : ""
      }`,
      SURFACE,
      "12px 28px 24px"
    )}`
  )
}

/** 6. How it works: the four stages as step cards, the current one dark. */
function howItWorks(c: AdsClient) {
  const at = Math.max(0, CLIENT_STAGES.findIndex((s) => s.id === c.stage))
  const step = (i: number) => {
    const s = CLIENT_STAGES[i]
    const now = i === at
    const done = i < at
    const tag = now ? "&#8226; Now" : done ? "&#10003; Done" : ""
    return card(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="${mono(now ? MUTED_DARK : MUTED, 12)}">${String(i + 1).padStart(2, "0")} &mdash; ${esc(s.label)}</td><td align="right" style="${mono(now ? "#ffffff" : GREEN, 11)}">${tag}</td></tr></table><p style="margin:26px 0 0;font:600 18px/1.3 ${SANS};letter-spacing:-.01em;color:${now ? "#ffffff" : INK}">${esc(s.detail)}</p>`,
      now ? INK : SURFACE,
      "22px"
    )
  }
  return section(`${bracket("How it works")}${heading("Four stages, and you can see each one.")}${twoUp(step(0), step(1))}${twoUp(step(2), step(3))}`)
}

/** 7. The founder block: who they deal with, how updates come, and the dashboard button. */
function founder(c: AdsClient, dashboard: string) {
  const stats: [string, string, string][] = [
    ["1", "Point of contact", "You deal with me directly"],
    c.weeklyEmails ? ["Mon", "Weekly updates", "A short email when there's news"] : ["Any time", "Your dashboard", "Every change, whenever you look"],
    ["1", "Monthly report", "In plain English"],
  ]
  const rows = stats
    .map(
      ([big, k, v], i) =>
        `<tr><td valign="top" style="width:86px;padding:16px 0;${i ? `border-top:1px solid ${LINE_DARK};` : ""}font:600 30px/1 ${SANS};letter-spacing:-.02em;color:#ffffff">${esc(big)}</td><td valign="top" style="padding:16px 0;${i ? `border-top:1px solid ${LINE_DARK};` : ""}"><p style="margin:0;font:600 15px/1.35 ${SANS};color:#ffffff">${esc(k)}</p><p style="margin:2px 0 0;font:500 14px/1.4 ${SANS};color:${MUTED_DARK}">${esc(v)}</p></td></tr>`
    )
    .join("")
  return section(
    card(
      `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="middle" style="padding:0 14px 0 0"><img src="${PHOTO}" width="56" height="56" alt="Karan" style="display:block;border:0;width:56px;height:56px;border-radius:12px"></td><td valign="middle"><p style="margin:0;${mono(MUTED_DARK, 12)}">Who you'll work with</p><p style="margin:4px 0 0;font:600 17px/1.3 ${SANS};color:#ffffff">Karan, founder of Scalr</p></td></tr></table><h2 class="h2" style="margin:26px 0 8px;font:600 28px/1.18 ${SANS};letter-spacing:-.02em;color:#ffffff">I'm looking forward to working with you.</h2><p style="margin:0 0 12px;font:500 15px/1.5 ${SANS};color:${MUTED_DARK}">Any questions, reply to this email or call <a href="${v4Contact.tel}" style="color:#ffffff">${esc(v4Contact.phone)}</a>. It comes straight to me.</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 26px">${rows}</table>${button(dashboard, "Open your dashboard", "light", 250)}`,
      INK,
      "30px",
      32
    )
  )
}

/** 8. The giant wordmark and the small print. */
function footer() {
  return `<tr><td class="side" style="padding:0 12px"><img src="${WORDMARK}" width="552" alt="Scalr" style="display:block;border:0;width:100%;max-width:552px;height:auto;font:400 60px/1 ${SANS};color:${INK}"><p style="margin:20px 0 0;${mono(MUTED, 11)}">Scalr&nbsp;&nbsp;&#8226;&nbsp;&nbsp;${esc(v4Contact.location)}&nbsp;&nbsp;&#8226;&nbsp;&nbsp;<a href="${esc(siteConfig.url)}" style="color:${MUTED}">scalr.co.nz</a></p><p style="margin:8px 0 0;font:500 13px/1.5 ${SANS};color:${MUTED}">Keep this email to open your dashboard any time.</p></td></tr>`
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

  const rows = [
    hero(c, dashboard, first),
    gap(64),
    standing(c),
    gap(auditDone ? 56 : 24),
    firstFixes(c, dashboard),
    auditDone ? gap(56) : "",
    needs(c),
    c.welcomeNote ? gap(64) : "",
    included(c),
    gap(64),
    howItWorks(c),
    gap(52),
    founder(c, dashboard),
    gap(56),
    footer(),
  ].join("\n")

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title>
<style>
@media (max-width:540px){
.stack{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important}
.hero{padding:24px 20px!important;border-radius:24px!important}
.h1{font-size:38px!important}
.h2{font-size:26px!important;text-indent:0!important}
.pad{padding:22px!important}
.side{padding:0 4px!important}
.btn{width:100%!important}
}
</style></head>
<body style="margin:0;padding:0;background:${PAGE}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${PAGE}" style="background:${PAGE}"><tr><td align="center" style="padding:8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
${rows}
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
      : `First up, I'll check what's working and what isn't, and put what I find on your dashboard.`,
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
