/**
 * The welcome email every new Scalr client gets: one designed template for every service, filled
 * in from the client's record (their service, what's included, where things are up to, their
 * check-up if it's done, and what Karan needs from them). Table layout with inline styles and
 * bgcolor attributes so it holds up in Gmail, Outlook and Apple Mail; one small media query
 * stacks the columns on phones where the inbox allows it.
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

const LOGO = `${siteConfig.url.replace(/\/$/, "")}/v4/email/scalr-logo.png`
const PHOTO = `${siteConfig.url.replace(/\/$/, "")}/v4/email/karan.jpg`

/**
 * Three layouts of the same email, all filled in from the client's record:
 * - letter: a short personal note from Karan with one button
 * - tour: a guided tour of the service and dashboard, section by section
 * - kit: a bold welcome pack with the plan as a timeline and answers to common questions
 */
export type WelcomeDesign = "letter" | "tour" | "kit"
export const WELCOME_DESIGNS: Record<WelcomeDesign, string> = {
  letter: "Personal letter",
  tour: "Guided tour",
  kit: "Welcome pack",
}

const INK = "#111212"
const INK_LINE = "#2c2d2d"
const ON_INK_MUTED = "#a7a7a7"
const PAGE = "#f5f5f5"
const LINE = "#e3e3e3"
const MUTED = "#636363"
const NOTE = "#fdebb4"
const GREEN_BG = "#d6f5dd"
const GREEN = "#1f5a32"
const BLUE_BG = "#e8edf6"
const BLUE = "#4a5f86"
const SANS = "'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "'DM Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"

const STATUS: Record<FindingStatus, { label: string; bg: string; fg: string }> = {
  doing: { label: "Working on it", bg: NOTE, fg: INK },
  next: { label: "Up next", bg: PAGE, fg: MUTED },
  fixed: { label: "Fixed", bg: GREEN_BG, fg: GREEN },
  yours: { label: "Your step", bg: BLUE_BG, fg: BLUE },
}

const label = (text: string, color = MUTED) =>
  `<p style="margin:0 0 14px;font:500 12px/1.4 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${color}">[ ${esc(text)} ]</p>`

const h2 = (text: string) =>
  `<h2 style="margin:0 0 18px;font:600 21px/1.25 ${SANS};letter-spacing:-.01em;color:${INK}">${esc(text)}</h2>`

const para = (html: string, color = INK, size = 16) =>
  `<p style="margin:0 0 16px;font:400 ${size}px/1.6 ${SANS};color:${color}">${html}</p>`

/** A white rounded section with space below it. */
const card = (inner: string, bg = "#ffffff") =>
  `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${bg}" style="background:${bg};border-radius:24px"><tr><td class="pad" style="padding:32px">${inner}</td></tr></table></td></tr>`

const button = (href: string, text: string, dark: boolean) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 0"><tr><td bgcolor="${dark ? INK : "#ffffff"}" style="background:${dark ? INK : "#ffffff"};border-radius:14px"><a href="${esc(href)}" style="display:inline-block;padding:15px 24px;font:500 13px/1 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${dark ? "#ffffff" : INK};text-decoration:none">${esc(text)} &rarr;</a></td></tr></table>`

const chip = (s: FindingStatus) =>
  `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${STATUS[s].bg};font:500 11px/1.4 ${MONO};letter-spacing:.04em;text-transform:uppercase;color:${STATUS[s].fg};white-space:nowrap">${STATUS[s].label}</span>`

/** Service, fee and start date across the bottom of the dark welcome block. */
function heroFacts(c: AdsClient) {
  const cells: [string, string][] = [
    ["Service", SERVICE_PRESETS[serviceOf(c)].label],
    ["Monthly fee", nzd(c.fee)],
    ["Started", dayLabel(c.startDate)],
  ]
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 0;border-top:1px solid ${INK_LINE}"><tr>${cells
    .map(
      ([k, v]) =>
        `<td class="stack" valign="top" style="padding:16px 12px 0 0;width:33%"><p style="margin:0 0 4px;font:500 11px/1.4 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${ON_INK_MUTED}">${esc(k)}</p><p style="margin:0;font:500 15px/1.4 ${SANS};color:#ffffff">${esc(v)}</p></td>`
    )
    .join("")}</tr></table>`
}

/** The four stages as a row of dots: done, now, later. */
function stages(c: AdsClient) {
  const at = CLIENT_STAGES.findIndex((s) => s.id === c.stage)
  const now = CLIENT_STAGES[Math.max(0, at)]
  const cells = CLIENT_STAGES.map((s, i) => {
    const done = i < at
    const current = i === at
    const dot = done
      ? `<span style="display:inline-block;width:26px;height:26px;border-radius:13px;background:${INK};color:#ffffff;font:600 14px/26px ${SANS};text-align:center">&#10003;</span>`
      : current
        ? `<span style="display:inline-block;width:22px;height:22px;border-radius:13px;border:2px solid ${INK};background:${NOTE}"></span>`
        : `<span style="display:inline-block;width:22px;height:22px;border-radius:13px;border:2px solid ${LINE};background:#ffffff"></span>`
    const state = done ? "Done" : current ? "Now" : "Later"
    return `<td valign="top" style="width:25%;padding:0 6px 0 0">${dot}<p style="margin:10px 0 2px;font:600 14px/1.3 ${SANS};color:${done || current ? INK : MUTED}">${esc(s.label)}</p><p style="margin:0;font:500 11px/1.4 ${MONO};letter-spacing:.05em;text-transform:uppercase;color:${current ? INK : MUTED}">${state}</p></td>`
  }).join("")
  return `${label("Where we're up to")}${h2(now.detail)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cells}</tr></table>`
}

/** What the fee covers, as numbered rows. */
function included(c: AdsClient) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const rows = c.scope
    .map(
      (line, i) =>
        `<tr><td valign="top" style="width:44px;padding:0 0 12px"><span style="display:inline-block;width:32px;height:32px;border-radius:10px;background:${PAGE};font:500 12px/32px ${MONO};color:${INK};text-align:center">${String(i + 1).padStart(2, "0")}</span></td><td valign="top" style="padding:6px 0 12px;font:400 15px/1.5 ${SANS};color:${INK}">${esc(line)}</td></tr>`
    )
    .join("")
  return `${label("What's included")}${h2(`What your ${nzd(c.fee)} a month covers`)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>${
    preset.aside ? para(esc(preset.aside), MUTED, 14).replace("margin:0 0 16px", "margin:4px 0 0") : ""
  }`
}

/** The published check-up in a glance: three counts and the first few fixes. */
function checkup(c: AdsClient, dashboard: string) {
  const a = c.audit
  if (!a?.publishedAt) return ""
  const fixing = a.findings.filter((f) => f.status !== "yours").length
  const yours = a.findings.filter((f) => f.status === "yours").length
  const tiles: [string, number, string, string][] = [
    ["Going well", a.wins.length, GREEN_BG, GREEN],
    ["Fixes planned", fixing, NOTE, INK],
    ["For you", yours, BLUE_BG, BLUE],
  ]
  const tileRow = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr>${tiles
    .map(
      ([k, n, bg, fg], i) =>
        `<td class="stack" valign="top" style="width:33%;padding:0 ${i < 2 ? 8 : 0}px 8px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${bg}" style="background:${bg};border-radius:16px"><tr><td style="padding:16px"><p style="margin:0;font:600 30px/1 ${SANS};color:${fg}">${n}</p><p style="margin:8px 0 0;font:500 11px/1.4 ${MONO};letter-spacing:.05em;text-transform:uppercase;color:${fg}">${esc(k)}</p></td></tr></table></td>`
    )
    .join("")}</tr></table>`
  const top = a.findings.slice(0, 3)
  const list = top
    .map(
      (f, i) =>
        `<tr><td style="padding:14px 0;${i ? `border-top:1px solid ${LINE};` : ""}"><p style="margin:0 0 6px">${chip(f.status)}</p><p style="margin:0;font:500 15px/1.45 ${SANS};color:${INK}">${esc(f.title)}</p></td></tr>`
    )
    .join("")
  const more = a.findings.length - top.length
  return `${label("Your check-up at a glance")}${h2("Your account check-up is done")}${para(esc(a.summary), INK, 15)}${tileRow}${
    top.length ? `<p style="margin:0;font:500 12px/1.4 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${MUTED}">First on the list</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px">${list}</table>` : ""
  }${para(`${more > 0 ? `Plus ${more} more. ` : ""}<a href="${esc(dashboard)}" style="color:${INK}">See the full check-up on your dashboard</a>.`, MUTED, 14)}`
}

/** How the work reaches them, in short labelled rows. */
function howWeWork(c: AdsClient) {
  const rows: [string, string][] = [
    ["Your dashboard", "Every change I make and how your numbers are tracking, any time you want to look."],
    ...(c.weeklyEmails ? ([["Monday updates", "A short email on Mondays when there's something new."]] as [string, string][]) : []),
    ["Monthly report", "Your results each month, in plain English."],
    ["Questions", `Reply to any of my emails, or call me on ${v4Contact.phone}.`],
  ]
  return `${label("How we'll work together")}${h2("Always know where things stand")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows
    .map(
      ([k, v], i) =>
        `<tr><td class="stack" valign="top" style="width:150px;padding:14px 16px 14px 0;${i ? `border-top:1px solid ${LINE};` : ""}font:500 12px/1.5 ${MONO};letter-spacing:.05em;text-transform:uppercase;color:${MUTED}">${esc(k)}</td><td class="stack" valign="top" style="padding:14px 0;${i ? `border-top:1px solid ${LINE};` : ""}font:400 15px/1.5 ${SANS};color:${INK}">${esc(v)}</td></tr>`
    )
    .join("")}</table>`
}


/** Karan's round photo, name and contact details. */
function signature(size = 56) {
  return `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="middle" style="padding:0 14px 0 0"><img src="${PHOTO}" width="${size}" height="${size}" alt="Karan" style="display:block;border:0;width:${size}px;height:${size}px;border-radius:${size / 2}px"></td><td valign="middle"><p style="margin:0;font:600 16px/1.4 ${SANS};color:${INK}">Karan</p><p style="margin:0;font:400 14px/1.5 ${SANS};color:${MUTED}">Scalr · <a href="${v4Contact.mailto}" style="color:${MUTED}">${v4Contact.email}</a> · <a href="${v4Contact.tel}" style="color:${MUTED}">${v4Contact.phone}</a></p></td></tr></table>`
}

/** The page around every design: background, logo, sections and footer. */
function shell(subject: string, preheader: string, sections: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title>
<style>@media (max-width:520px){.stack{display:block!important;width:100%!important;padding-right:0!important}.pad{padding:26px 22px!important}.big{font-size:30px!important}}</style></head>
<body style="margin:0;padding:0;background:${PAGE}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${PAGE}" style="background:${PAGE}"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="padding:0 8px 20px"><a href="${esc(siteConfig.url)}" style="text-decoration:none;color:${INK}"><img src="${LOGO}" width="132" height="35" alt="Scalr" style="display:block;border:0;outline:none;width:132px;height:35px;font:600 28px/1 ${SANS};color:${INK}"></a></td></tr>
${sections}
<tr><td style="padding:12px 8px 0;font:400 13px/1.6 ${SANS};color:${MUTED}">Scalr · ${esc(v4Contact.location)} · <a href="${esc(siteConfig.url)}" style="color:${MUTED}">scalr.co.nz</a></td></tr>
</table></td></tr></table></body></html>`
}

/** A service name inside a sentence: "Google Ads management" keeps its capitals, "Website design" becomes "website design". */
const inSentence = (label: string) => (/^Google/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1))

/** First sentence of a paragraph, for a one-line summary. */
const firstSentence = (t: string) => (t.match(/^.*?[.!?](\s|$)/)?.[0] ?? t).trim()

/** Design 1: a short personal note from Karan. */
function letterSections(c: AdsClient, dashboard: string, first: string) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const a = c.audit?.publishedAt ? c.audit : undefined
  const top = a?.findings.find((f) => f.status !== "yours")
  const body = [
    `Thanks for choosing Scalr for your ${esc(inSentence(preset.label))}. I'm looking forward to working with you on ${esc(c.client.business)}.`,
    a
      ? `I've already finished your account check-up. The short version: ${esc(firstSentence(a.summary))}${top ? ` The first thing I'm fixing: ${esc(top.title.replace(/[.!?]$/, ""))}.` : ""}`
      : `First up, I'll go through your account to see what's working and what isn't, then share what I find on your dashboard.`,
    `Everything I do for you shows up on your private dashboard as I go${c.weeklyEmails ? ", and I'll send you a short summary on Mondays when there's something new" : ""}. Keep this email to open it any time.`,
  ]
  const ticks = c.scope
    .map((line) => `<tr><td valign="top" style="width:26px;padding:0 0 10px;font:600 15px/1.5 ${SANS};color:${GREEN}">&#10003;</td><td valign="top" style="padding:0 0 10px;font:400 15px/1.5 ${SANS};color:${INK}">${esc(line)}</td></tr>`)
    .join("")
  return [
    card(
      `${signature(48)}<h1 class="big" style="margin:28px 0 20px;font:600 32px/1.15 ${SANS};letter-spacing:-.02em;color:${INK}">Welcome to Scalr, ${esc(first)}</h1>${body.map((b) => para(b)).join("")}<div style="margin:8px 0 0">${button(dashboard, "Open your dashboard", true)}</div>`
    ),
    c.welcomeNote ? card(`${label("What I need from you")}<p style="margin:0;font:500 16px/1.6 ${SANS};color:${INK}">${esc(c.welcomeNote)}</p>`, NOTE) : "",
    card(
      `${label(`Included for ${nzd(c.fee)} a month`)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${ticks}</table>${preset.aside ? `<p style="margin:6px 0 0;font:400 14px/1.6 ${SANS};color:${MUTED}">${esc(preset.aside)}</p>` : ""}`,
      "#ffffff"
    ),
    card(`${para("Any questions, just reply to this email. It comes straight to me.")}<p style="margin:0 0 18px;font:400 16px/1.6 ${SANS};color:${INK}">Talk soon,</p>${signature(48)}`),
  ].join("\n")
}

/** Design 3: a bold welcome pack. */
function kitSections(c: AdsClient, dashboard: string, first: string) {
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const a = c.audit?.publishedAt ? c.audit : undefined
  const at = Math.max(0, CLIENT_STAGES.findIndex((s) => s.id === c.stage))

  const hero = `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${NOTE}" style="background:${NOTE};border-radius:24px"><tr><td class="pad" style="padding:40px 32px">${label(`Your ${inSentence(preset.label)} starts now`, INK)}<h1 class="big" style="margin:0 0 18px;font:700 40px/1.08 ${SANS};letter-spacing:-.03em;color:${INK}">Welcome aboard, ${esc(first)}.</h1><p style="margin:0 0 26px;font:400 17px/1.6 ${SANS};color:${INK}">Here's your welcome pack for ${esc(c.client.business)}: the plan, what's included and how you'll always know where things stand.</p>${button(dashboard, "Open your dashboard", true)}</td></tr></table></td></tr>`

  const three: [string, string][] = [
    ["Your dashboard", "Every change I make and where things are up to, whenever you want to look."],
    ["Your updates", c.weeklyEmails ? "A short email on Mondays when there's something new, and a monthly report in plain English." : "A monthly report in plain English."],
    ["Your contact", `Me, directly. Reply to any email or call ${v4Contact.phone}.`],
  ]
  const threeRow = card(
    `${label("Three things to know")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${three
      .map(
        ([k, v], i) =>
          `<td class="stack" valign="top" style="width:33%;padding:0 ${i < 2 ? 16 : 0}px 16px 0"><p style="margin:0 0 8px;font:700 34px/1 ${SANS};color:${INK}">${i + 1}</p><p style="margin:0 0 6px;font:600 16px/1.35 ${SANS};color:${INK}">${esc(k)}</p><p style="margin:0;font:400 14px/1.55 ${SANS};color:${MUTED}">${esc(v)}</p></td>`
      )
      .join("")}</tr></table>`
  )

  const plan = card(
    `${label("The plan")}${h2("Four stages, and you're never left guessing")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${CLIENT_STAGES.map((s, i) => {
      const done = i < at
      const now = i === at
      const dot = done
        ? `<span style="display:inline-block;width:28px;height:28px;border-radius:14px;background:${INK};color:#ffffff;font:600 14px/28px ${SANS};text-align:center">&#10003;</span>`
        : `<span style="display:inline-block;width:24px;height:24px;border-radius:14px;border:2px solid ${now ? INK : LINE};background:${now ? NOTE : "#ffffff"};font:600 12px/24px ${SANS};color:${now ? INK : MUTED};text-align:center">${i + 1}</span>`
      const line = i < CLIENT_STAGES.length - 1 ? `<div style="width:2px;height:22px;margin:4px 0 0 13px;background:${done ? INK : LINE}"></div>` : ""
      return `<tr><td valign="top" style="width:44px">${dot}${line}</td><td valign="top" style="padding:3px 0 0"><p style="margin:0;font:600 16px/1.35 ${SANS};color:${done || now ? INK : MUTED}">${esc(s.label)}${now ? ` <span style="display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:${INK};font:500 10px/1.5 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:#ffffff;vertical-align:2px">Now</span>` : ""}</p><p style="margin:2px 0 0;font:400 14px/1.5 ${SANS};color:${MUTED}">${esc(s.detail)}</p></td></tr>`
    }).join("")}</table>`
  )

  const stats = a
    ? `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${INK}" style="background:${INK};border-radius:24px"><tr><td class="pad" style="padding:32px">${label("Your check-up is done", ON_INK_MUTED)}<p style="margin:0 0 22px;font:400 16px/1.6 ${SANS};color:#e9e9e9">${esc(firstSentence(a.summary))}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${(
        [
          [a.wins.length, "going well"],
          [a.findings.filter((f) => f.status !== "yours").length, "fixes planned"],
          [a.findings.filter((f) => f.status === "yours").length, "for you"],
        ] as [number, string][]
      )
        .map(
          ([n, k]) =>
            `<td valign="top" style="width:33%;padding:0 12px 0 0;border-left:1px solid ${INK_LINE};padding-left:14px"><p style="margin:0;font:700 34px/1 ${SANS};color:#ffffff">${n}</p><p style="margin:6px 0 0;font:500 11px/1.4 ${MONO};letter-spacing:.05em;text-transform:uppercase;color:${ON_INK_MUTED}">${k}</p></td>`
        )
        .join("")}</tr></table><p style="margin:22px 0 0"><a href="${esc(dashboard)}" style="font:500 13px/1 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:#ffffff">See the full check-up &rarr;</a></p></td></tr></table></td></tr>`
    : ""

  const pairs: string[][] = []
  for (let i = 0; i < c.scope.length; i += 2) pairs.push(c.scope.slice(i, i + 2))
  const grid = card(
    `${label("What's included")}${h2(`Everything in your ${nzd(c.fee)} a month`)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${pairs
      .map(
        (row) =>
          `<tr>${row
            .map(
              (line, j) =>
                `<td class="stack" valign="top" style="width:50%;padding:0 ${j === 0 ? 8 : 0}px 8px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${PAGE}" style="background:${PAGE};border-radius:16px"><tr><td style="padding:16px;font:400 14px/1.5 ${SANS};color:${INK}"><span style="font:600 15px/1 ${SANS};color:${GREEN}">&#10003;</span>&nbsp; ${esc(line)}</td></tr></table></td>`
            )
            .join("")}${row.length === 1 ? `<td class="stack" style="width:50%"></td>` : ""}</tr>`
      )
      .join("")}</table>`
  )

  const faqs: [string, string][] = [
    ...(preset.aside ? ([["Who pays for the ads?", preset.aside]] as [string, string][]) : []),
    ["Where do I see what's been done?", "On your dashboard. Every change goes on it as I make it, with a plain-English note on why."],
    ["How do I reach you?", `Reply to any of my emails, or call me on ${v4Contact.phone}. It comes straight to me.`],
  ]
  const faq = card(
    `${label("Good to know")}${faqs
      .map(
        ([q, a2], i) =>
          `<div style="padding:${i ? 16 : 0}px 0 16px;${i ? `border-top:1px solid ${LINE};` : ""}"><p style="margin:0 0 4px;font:600 16px/1.4 ${SANS};color:${INK}">${esc(q)}</p><p style="margin:0;font:400 15px/1.55 ${SANS};color:${MUTED}">${esc(a2)}</p></div>`
      )
      .join("")}`
  )

  const needs = c.welcomeNote ? card(`${label("What I need from you")}<p style="margin:0;font:500 16px/1.6 ${SANS};color:${INK}">${esc(c.welcomeNote)}</p>`, BLUE_BG) : ""
  const sign = card(`${para("I'm looking forward to working with you.")}${signature(56)}`)
  return [hero, threeRow, needs, plan, stats, grid, faq, sign].join("\n")
}

export type WelcomeParts = { subject: string; preheader: string; html: string; text: string }

/** Builds the welcome email for any client. `dashboard` is their private dashboard link. */
export function buildWelcomeEmail(c: AdsClient, dashboard: string, design: WelcomeDesign = "tour"): WelcomeParts {
  const first = firstName(c.client.name)
  const preset = SERVICE_PRESETS[serviceOf(c)]
  const subject = `Welcome to Scalr, ${first}`
  const auditDone = Boolean(c.audit?.publishedAt)
  const intro = `Thanks for choosing Scalr. Your ${inSentence(preset.label)} for ${c.client.business} starts now. Here's what's included, where things are up to and where to see it all.`
  const preheader = auditDone
    ? `Your ${inSentence(preset.label)} starts now, and your check-up is already on your dashboard.`
    : `Your ${inSentence(preset.label)} starts now. Here's what's included and what happens next.`

  const hero = `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${INK}" style="background:${INK};border-radius:24px"><tr><td class="pad" style="padding:36px 32px">${label("Welcome to Scalr", ON_INK_MUTED)}<h1 style="margin:0 0 16px;font:600 34px/1.15 ${SANS};letter-spacing:-.02em;color:#ffffff">Welcome aboard, ${esc(first)}</h1><p style="margin:0 0 24px;font:400 17px/1.6 ${SANS};color:#e9e9e9">${esc(intro)}</p>${button(dashboard, "Open your dashboard", false)}${heroFacts(c)}</td></tr></table></td></tr>`

  const needs = c.welcomeNote
    ? card(`${label("What I need from you")}<p style="margin:0;font:500 16px/1.6 ${SANS};color:${INK}">${esc(c.welcomeNote)}</p>`, NOTE)
    : ""

  const signoff = card(
    `${para("I'm looking forward to working with you.")}<p style="margin:0 0 20px;font:400 16px/1.6 ${SANS};color:${INK}">Karan<br><span style="color:${MUTED}">Scalr</span></p>${button(dashboard, "Open your dashboard", true)}<p style="margin:20px 0 0;font:400 14px/1.6 ${SANS};color:${MUTED}"><a href="${v4Contact.mailto}" style="color:${MUTED}">${v4Contact.email}</a> · <a href="${v4Contact.tel}" style="color:${MUTED}">${v4Contact.phone}</a><br>Keep this email to open your dashboard any time.</p>`
  )

  const sections = [hero, card(stages(c)), card(included(c)), checkup(c, dashboard) ? card(checkup(c, dashboard)) : "", needs, card(howWeWork(c)), signoff].join("\n")

  const body = design === "letter" ? letterSections(c, dashboard, first) : design === "kit" ? kitSections(c, dashboard, first) : sections
  const html = shell(subject, preheader, body)

  const a = c.audit
  const text = [
    `Hi ${first},`,
    intro,
    `Where we're up to: ${CLIENT_STAGES.find((s) => s.id === c.stage)?.label ?? ""}`,
    `What's included (${nzd(c.fee)} a month):\n${c.scope.map((s) => `- ${s}`).join("\n")}`,
    preset.aside,
    auditDone && a ? `Your account check-up is done. ${a.summary}\nFirst on the list:\n${a.findings.slice(0, 3).map((f) => `- ${f.title} (${STATUS[f.status].label})`).join("\n")}` : "",
    c.welcomeNote ? `What I need from you: ${c.welcomeNote}` : "",
    `Your dashboard shows every change I make and how your numbers are tracking${c.weeklyEmails ? ", and I'll email you a short summary on Mondays when there's something new" : ""}. Keep this email to open it any time.`,
    `Your dashboard: ${dashboard}`,
    `Karan\nScalr\n${v4Contact.email} · ${v4Contact.phone}`,
  ]
    .filter(Boolean)
    .join("\n\n")

  return { subject, preheader, html, text }
}
