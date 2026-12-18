/**
 * Scalr-branded HTML for the render emails (client and internal). Table layout with inline
 * styles so it holds up in Gmail, Outlook and Apple Mail; the plain-text part is still sent
 * alongside by `sendEmail`. Colours match the site: ink #111212, page #f5f5f5, surface #ffffff,
 * line #d9d9d9, muted #636363, navy #4a5f86, note #fdebb4.
 */
import { siteConfig } from "@/config/site"
import { esc, siteOrigin } from "@/lib/v4/renders"

/** The Scalr wordmark (brand typeface) as a PNG, always from the live site so preview-deployment
 * emails don't point at a password-protected host. Alt text keeps it readable with images off. */
const LOGO = `${siteConfig.url.replace(/\/$/, "")}/v4/email/scalr-logo.png`

const INK = "#111212"
const PAGE = "#f5f5f5"
const LINE = "#d9d9d9"
const MUTED = "#636363"
const NOTE = "#fdebb4"
const SANS = "'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "'DM Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"

export type BrandEmail = {
  /** Small bracketed label above the title, e.g. "Render previews". */
  label: string
  title: string
  /** Paragraphs as HTML. Escape anything that came from a person with `esc`. */
  paragraphs: string[]
  /** Main button. */
  cta?: { href: string; label: string }
  /** A quoted block, e.g. a client's comment. Plain text; escaped here. */
  quote?: string
  /** Rows of facts for internal emails, e.g. [["Pack", "Single home"]]. Plain text; escaped here. */
  facts?: [string, string][]
  /** Highlighted note under the paragraphs, e.g. "Test payment". Plain text; escaped here. */
  note?: string
  /** Hidden preview line some inboxes show next to the subject. */
  preheader?: string
  /** Bulleted list under the paragraphs. Plain text; escaped here. */
  list?: string[]
  /** Paragraphs (HTML) after the list, e.g. next steps. Escape anything from a person. */
  after?: string[]
  /** Smaller grey line after the list, e.g. what the fee doesn't include. Plain text; escaped here. */
  aside?: string
  /** Client emails sign off from Karan; internal ones don't. */
  signoff?: boolean
  /** Footer link; the renders page unless set. */
  footer?: { href: string; label: string }
}

const p = (html: string) =>
  `<p style="margin:0 0 16px;font:400 16px/1.6 ${SANS};color:${INK}">${html}</p>`

export function brandEmail(e: BrandEmail) {
  const origin = siteOrigin()
  const facts = e.facts?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-top:1px solid ${LINE}">${e.facts
        .map(
          ([k, v]) =>
            `<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid ${LINE};font:500 12px/1.4 ${MONO};letter-spacing:.04em;text-transform:uppercase;color:${MUTED};vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid ${LINE};font:400 15px/1.5 ${SANS};color:${INK};vertical-align:top">${esc(v).replace(/\n/g, "<br>")}</td></tr>`
        )
        .join("")}</table>`
    : ""
  const quote = e.quote
    ? `<div style="margin:0 0 20px;padding:16px 18px;background:${PAGE};border-radius:14px;font:400 15px/1.6 ${SANS};color:${INK}">${esc(e.quote).replace(/\n/g, "<br>")}</div>`
    : ""
  const note = e.note
    ? `<div style="margin:0 0 20px;padding:12px 16px;background:${NOTE};border-radius:12px;font:500 14px/1.5 ${SANS};color:${INK}">${esc(e.note)}</div>`
    : ""
  const cta = e.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="background:${INK};border-radius:14px"><a href="${esc(e.cta.href)}" style="display:inline-block;padding:15px 24px;font:500 13px/1 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:#ffffff;text-decoration:none">${esc(e.cta.label)} &rarr;</a></td></tr></table>`
    : ""
  const list = e.list?.length
    ? `<ul style="margin:0 0 20px;padding:0 0 0 20px">${e.list
        .map((li) => `<li style="margin:0 0 8px;font:400 15px/1.55 ${SANS};color:${INK}">${esc(li)}</li>`)
        .join("")}</ul>`
    : ""
  const footer = e.footer ?? { href: `${origin}/renders`, label: "scalr.co.nz/renders" }
  const signoff = e.signoff ? p(`Karan<br><span style="color:${MUTED}">Scalr</span>`) : ""

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(e.title)}</title></head>
<body style="margin:0;padding:0;background:${PAGE}">
${e.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(e.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="padding:0 8px 20px"><a href="${esc(origin)}" style="text-decoration:none;color:${INK}"><img src="${LOGO}" width="132" height="35" alt="Scalr" style="display:block;border:0;outline:none;width:132px;height:35px;font:600 28px/1 ${SANS};color:${INK}"></a></td></tr>
<tr><td style="background:#ffffff;border-radius:24px;padding:36px 32px">
<p style="margin:0 0 14px;font:500 12px/1.4 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${MUTED}">[ ${esc(e.label)} ]</p>
<h1 style="margin:0 0 20px;font:600 26px/1.2 ${SANS};letter-spacing:-.02em;color:${INK}">${esc(e.title)}</h1>
${e.paragraphs.map(p).join("")}${list}${e.aside ? `<p style="margin:0 0 16px;font:400 14px/1.6 ${SANS};color:${MUTED}">${esc(e.aside)}</p>` : ""}${quote}${(e.after ?? []).map(p).join("")}${facts}${note}${cta}${signoff}
</td></tr>
<tr><td style="padding:20px 8px 0;font:400 13px/1.6 ${SANS};color:${MUTED}">Scalr · Christchurch, New Zealand · <a href="${esc(footer.href)}" style="color:${MUTED}">${esc(footer.label)}</a></td></tr>
</table></td></tr></table></body></html>`
}
