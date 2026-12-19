/**
 * Emails to Google Ads clients: welcome, audit ready, weekly changes and the monthly report.
 * Written in Karan's voice; every one links to the client's private dashboard. Sent only from
 * Karan's admin page (and the Monday update email, for clients he has welcomed).
 */
import {
  AD_SPEND_NOTE,
  clientDashboardHref,
  costPerLead,
  dayLabel,
  monthName,
  nzd,
  UPDATE_CATEGORIES,
  type AdsClient,
  type ClientUpdate,
  type MonthStats,
} from "@/lib/v4/clients"
import { brandEmail } from "@/lib/v4/render-email"
import { esc, firstName, sendEmail, siteOrigin } from "@/lib/v4/renders"

const LABEL = "Google Ads management"

const link = (c: AdsClient) => `${siteOrigin()}${clientDashboardHref(c.id, c.key)}`
const footer = () => ({ href: siteOrigin(), label: "scalr.co.nz" })
const cta = (c: AdsClient) => ({ href: link(c), label: "Open your dashboard" })

type Built = { subject: string; text: string; html: string }

function plain(parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join("\n\n") + "\n\nKaran\nScalr"
}

export function welcomeEmail(c: AdsClient): Built {
  const first = firstName(c.client.name)
  const subject = `Welcome to Scalr, ${first}`
  const intro = `Your Google Ads management with Scalr starts now. Here's what your ${nzd(c.fee)} a month covers:`
  // Once the check-up is on the dashboard, say so rather than promising it.
  const next = c.audit?.publishedAt
    ? "Your account check-up is already done. It's on your dashboard, with what's working, what I'm fixing first and anything I need from you."
    : "First up is the audit. I go through your account to see what's bringing in leads and what's wasting spend, then share the report and my plan on your dashboard."
  const dash = c.weeklyEmails
    ? "Your dashboard shows every change I make and how your numbers are tracking, and I'll email you a short summary on Mondays when there's something new. Keep this email to open it any time."
    : "Your dashboard shows every change I make and how your numbers are tracking. Keep this email to open it any time."
  return {
    subject,
    text: plain([
      `Hi ${first},`,
      intro,
      c.scope.map((s) => `- ${s}`).join("\n"),
      AD_SPEND_NOTE,
      next,
      c.welcomeNote,
      dash,
      `Your dashboard: ${link(c)}`,
    ]),
    html: brandEmail({
      label: LABEL,
      title: `Thanks for joining, ${first}`,
      preheader: "What your Google Ads management covers, and your private dashboard",
      paragraphs: [esc(intro)],
      list: c.scope,
      aside: AD_SPEND_NOTE,
      after: [esc(next), esc(dash)],
      note: c.welcomeNote || undefined,
      cta: cta(c),
      signoff: true,
      footer: footer(),
    }),
  }
}

export function auditEmail(c: AdsClient): Built {
  const first = firstName(c.client.name)
  const a = c.audit!
  const subject = "Your Google Ads check-up is done"
  const lead = "I've finished going through your Google Ads account. Here's the short version:"
  const fixing = a.findings.slice(0, 5).map((f) => f.title)
  const listIntro = "The main things I'm fixing:"
  const after = "Your dashboard shows what's going well, what I'm fixing and where each fix is up to."
  return {
    subject,
    text: plain([
      `Hi ${first},`,
      lead,
      a.summary,
      fixing.length > 0 && `${listIntro}\n${fixing.map((f) => `- ${f}`).join("\n")}`,
      after,
      `Your dashboard: ${link(c)}`,
    ]),
    html: brandEmail({
      label: LABEL,
      title: `${first}, your account check-up is done`,
      preheader: a.summary.slice(0, 120),
      paragraphs: [esc(lead), esc(a.summary), ...(fixing.length ? [esc(listIntro)] : [])],
      list: fixing.length ? fixing : undefined,
      after: [esc(after)],
      cta: cta(c),
      signoff: true,
      footer: footer(),
    }),
  }
}

export function updatesEmail(c: AdsClient, updates: ClientUpdate[]): Built {
  const first = firstName(c.client.name)
  const n = updates.length
  const subject = n === 1 ? "1 change to your Google Ads this week" : `${n} changes to your Google Ads this week`
  const lead = n === 1 ? "Here's the change I made to your account this week:" : `Here are the ${n} changes I made to your account this week:`
  const items = updates.map((u) => `${UPDATE_CATEGORIES[u.category]}: ${u.title}${u.detail ? `. ${u.detail}` : ""}`)
  return {
    subject,
    text: plain([`Hi ${first},`, lead, items.map((i) => `- ${i}`).join("\n"), `Everything's on your dashboard: ${link(c)}`]),
    html: brandEmail({
      label: LABEL,
      title: "This week on your Google Ads",
      preheader: updates.map((u) => u.title).join(", ").slice(0, 140),
      paragraphs: [esc(lead)],
      facts: updates.map((u) => [`${dayLabel(u.date)} · ${UPDATE_CATEGORIES[u.category]}`, u.detail ? `${u.title}\n${u.detail}` : u.title]),
      cta: cta(c),
      signoff: true,
      footer: footer(),
    }),
  }
}

export function reportEmail(c: AdsClient, m: MonthStats): Built {
  const first = firstName(c.client.name)
  const name = monthName(m.month)
  const cpl = costPerLead(m)
  const subject = `Your Google Ads report for ${name}`
  const lead = `Here's how your Google Ads went in ${name}.`
  const facts: [string, string][] = [
    ["Leads", String(m.leads)],
    ["Cost per lead", cpl ? nzd(cpl) : "No leads counted"],
    ["Ad spend", nzd(m.spend)],
    ["Clicks", m.clicks.toLocaleString("en-NZ")],
  ]
  return {
    subject,
    text: plain([`Hi ${first},`, lead, facts.map(([k, v]) => `${k}: ${v}`).join("\n"), m.note, `The full picture is on your dashboard: ${link(c)}`]),
    html: brandEmail({
      label: LABEL,
      title: `Your ${name} report`,
      preheader: `${m.leads} leads${cpl ? ` at ${nzd(cpl)} each` : ""}`,
      paragraphs: [esc(lead)],
      facts,
      note: m.note || undefined,
      cta: cta(c),
      signoff: true,
      footer: footer(),
    }),
  }
}

/** Sends one of the emails above to the client. */
export const sendClientEmail = (c: AdsClient, e: Built) =>
  sendEmail({ to: c.client.email, subject: e.subject, text: e.text, html: e.html })

/**
 * Emails the client the changes not yet sent and marks them sent. Returns how many went out
 * (0 when there was nothing new or the email failed). The caller saves the client.
 */
export async function sendPendingUpdates(c: AdsClient) {
  const pending = c.updates.filter((u) => !u.emailedAt).sort((a, b) => a.date.localeCompare(b.date) || a.at.localeCompare(b.at))
  if (pending.length === 0 || !c.client.email) return 0
  const ok = await sendClientEmail(c, updatesEmail(c, pending))
  if (!ok) return 0
  const now = new Date().toISOString()
  for (const u of pending) u.emailedAt = now
  c.lastDigestAt = now
  return pending.length
}
