/** /admin/clients/<id> — one Google Ads client: changes, numbers, check-up, welcome and details. */
import { ChartNoAxesColumn, ExternalLink, ListPlus, Mail } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"

import { ActionForm, Submit } from "@/components/admin/action-form"
import { CheckupEditor } from "@/components/admin/checkup-editor"
import { CopyButton } from "@/components/admin/copy-button"
import { EmailPreview } from "@/components/admin/email-preview"
import { Badge, Check, Empty, Facts, Field, PageHead, Panel } from "@/components/admin/ui"
import { WorkRecord, type WorkTab } from "@/components/admin/work-tabs"
import { CLIENT_TABS, clientNextStep, clientRow, lastMonth, type ClientTab } from "@/lib/v4/admin-clients"
import { when } from "@/lib/v4/admin-jobs"
import { reportJson } from "@/lib/v4/client-report"
import { one, requireAdmin, signedIn } from "@/lib/v4/admin-page"
import { seenClient } from "@/lib/v4/admin-data"
import {
  CLIENT_STAGES,
  clientDashboardHref,
  costPerLead,
  dayLabel,
  FINDING_STATUS,
  isClientId,
  leadWordOf,
  loadClient,
  monthName,
  nzd,
  nzToday,
  plural,
  sortedMonths,
  sortedUpdates,
  UPDATE_CATEGORIES,
  type AdsClient,
} from "@/lib/v4/clients"
import { firstName, siteOrigin } from "@/lib/v4/renders"

/** One read of the client for the page and its title. */
const client = cache(loadClient)

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const c = (await signedIn()) ? (seenClient(id) ?? (await client(id))) : null
  return { title: c?.client.business || "Client" }
}

const endpoint = (c: AdsClient) => `/api/clients/admin?client=${c.id}`
const preview = (c: AdsClient, kind: string) => `${endpoint(c)}&email=${kind}`
const firstOf = (c: AdsClient) => {
  const name = firstName(c.client.name)
  return name === "there" ? "the client" : name
}
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function ChangesTab({ c }: { c: AdsClient }) {
  const updates = sortedUpdates(c)
  const pending = updates.filter((u) => !u.emailedAt).length
  const changes = `${pending} change${pending === 1 ? "" : "s"}`
  return (
    <>
      <Panel
        title="Log a change"
        intro={`It shows on ${firstOf(c)}'s dashboard straight away. ${
          c.weeklyEmails ? "Changes not emailed yet go out together on Monday morning." : "Monday emails are off for this client."
        }`}
      >
        <ActionForm endpoint={endpoint(c)} action="update" reset className="ad-form">
          <Field id="title" label="What changed">
            <input id="title" name="title" className="ad-input" required maxLength={160} placeholder="86 negative keywords added" />
          </Field>
          <Field id="detail" label="Why, or what it means for them (optional)">
            <textarea id="detail" name="detail" className="ad-input" maxLength={600} />
          </Field>
          <div className="ad-fields ad-fields--2">
            <Field id="category" label="Type">
              <select id="category" name="category" className="ad-input">
                {Object.entries(UPDATE_CATEGORIES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="date" label="Date">
              <input id="date" name="date" type="date" className="ad-input" defaultValue={nzToday()} required />
            </Field>
          </div>
          <Check name="email">Email {firstOf(c)} now{c.weeklyEmails ? " instead of Monday" : ""}{pending ? `, with the ${changes} not sent yet` : ""}</Check>
          <Submit busyText="Logging" className="w-fit">
            Log change
          </Submit>
        </ActionForm>
      </Panel>

      <div className="ad-tablecard">
        <div className="ad-toolbar !px-[18px]">
          <h2 className="ad-h2">Changes</h2>
          {pending ? (
            <div className="ad-actions">
              <EmailPreview href={preview(c, "updates")}>Preview email</EmailPreview>
              <ActionForm endpoint={endpoint(c)} action="send-updates">
                <Submit
                  busyText="Sending"
                  disabled={!c.client.email}
                  confirm={{ title: `Email ${firstOf(c)} the ${changes} not yet sent?`, body: `It goes to ${c.client.email} now.`, yes: "Send now" }}
                >
                  Send {changes} now
                </Submit>
              </ActionForm>
            </div>
          ) : null}
        </div>
        {updates.length ? (
          <table className="ad-table ad-table--slim">
            <caption className="sr-only">Changes logged, newest first</caption>
            <thead>
              <tr>
                <th scope="col" className="ad-mono">Date</th>
                <th scope="col" className="ad-mono">Change</th>
                <th scope="col" className="ad-mono">Email</th>
                <th scope="col">
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {updates.map((u) => (
                <tr key={u.id}>
                  <td className="ad-muted ad-small whitespace-nowrap">{dayLabel(u.date)}</td>
                  <td className="ad-full">
                    <b className="font-semibold">{u.title}</b>
                    <span className="ad-muted ad-small block">{UPDATE_CATEGORIES[u.category] ?? "Other"}</span>
                    {u.detail ? <p className="mt-1 max-w-[70ch]">{u.detail}</p> : null}
                  </td>
                  <td>
                    {u.emailedAt ? (
                      <Badge tone="done">Emailed {when(u.emailedAt)}</Badge>
                    ) : (
                      <Badge tone="wait">{c.weeklyEmails ? "Goes out Monday" : "Not emailed"}</Badge>
                    )}
                  </td>
                  <td className="ad-right">
                    <ActionForm endpoint={endpoint(c)} action="delete-update" hidden={{ id: u.id }}>
                      <Submit
                        look="quiet"
                        className="ad-btn--danger"
                        busyText="Removing"
                        label={`Remove ${u.title}`}
                        confirm={{ title: "Remove this change from the dashboard?", body: u.title, yes: "Remove" }}
                      >
                        Remove
                      </Submit>
                    </ActionForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty icon={ListPlus} title="No changes logged yet">
            Log the first one above and it appears here and on their dashboard.
          </Empty>
        )}
        {c.lastDigestAt ? <p className="ad-foot">Last update email {when(c.lastDigestAt)}</p> : null}
      </div>
    </>
  )
}

function NumbersTab({ c }: { c: AdsClient }) {
  const months = sortedMonths(c)
  const word = leadWordOf(c)
  const results = capital(plural(word))
  return (
    <>
      <Panel title="Add a month" intro="From Google Ads, for the whole month. Saving a month again replaces it.">
        <ActionForm endpoint={endpoint(c)} action="month" className="ad-form">
          <div className="ad-fields ad-fields--2">
            <Field id="month" label="Month">
              <input id="month" name="month" type="month" className="ad-input" defaultValue={lastMonth()} required pattern="\d{4}-\d{2}" placeholder="2026-11" />
            </Field>
            <Field id="leads" label={`${results} (conversions)`}>
              <input id="leads" name="leads" type="number" min="0" step="1" inputMode="numeric" className="ad-input" required />
            </Field>
            <Field id="spend" label="Ad spend, NZD">
              <input id="spend" name="spend" inputMode="decimal" className="ad-input" required />
            </Field>
            <Field id="clicks" label="Clicks">
              <input id="clicks" name="clicks" type="number" min="0" step="1" inputMode="numeric" className="ad-input" required />
            </Field>
          </div>
          <Field id="month-note" label={`Note for ${firstOf(c)} (optional)`}>
            <textarea id="month-note" name="note" className="ad-input" maxLength={600} />
          </Field>
          <Check name="email">Email {firstOf(c)} the monthly report</Check>
          <Submit busyText="Saving" className="w-fit">
            Save month
          </Submit>
        </ActionForm>
      </Panel>
      <div className="ad-tablecard">
        <div className="ad-toolbar !px-[18px]">
          <h2 className="ad-h2">Monthly numbers</h2>
          {months.length ? <EmailPreview href={preview(c, "report")}>Preview latest report</EmailPreview> : null}
        </div>
        {months.length ? (
          <table className="ad-table ad-table--slim">
            <caption className="sr-only">Monthly numbers, newest first</caption>
            <thead>
              <tr>
                <th scope="col" className="ad-mono">Month</th>
                <th scope="col" className="ad-mono ad-right">{results}</th>
                <th scope="col" className="ad-mono ad-right">Per {word}</th>
                <th scope="col" className="ad-mono ad-right">Spend</th>
                <th scope="col" className="ad-mono ad-right">Clicks</th>
                <th scope="col">
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => {
                const cpl = costPerLead(m)
                return (
                  <tr key={m.month}>
                    <td className="ad-full">
                      <b className="font-semibold">{monthName(m.month)}</b>
                      <span className="ad-muted ad-small block">{m.emailedAt ? `Report emailed ${when(m.emailedAt)}` : "Report not emailed"}</span>
                    </td>
                    <td className="ad-num ad-right" data-label={results}>{m.leads}</td>
                    <td className="ad-num ad-right" data-label={`Per ${word}`}>{cpl ? nzd(cpl) : "None"}</td>
                    <td className="ad-num ad-right" data-label="Spend">{nzd(m.spend)}</td>
                    <td className="ad-num ad-right" data-label="Clicks">{m.clicks.toLocaleString("en-NZ")}</td>
                    <td className="ad-right">
                      <ActionForm endpoint={endpoint(c)} action="delete-month" hidden={{ month: m.month }}>
                        <Submit
                          look="quiet"
                          className="ad-btn--danger"
                          busyText="Removing"
                          label={`Remove ${monthName(m.month)}`}
                          confirm={{ title: `Remove ${monthName(m.month)}?`, body: "Its numbers leave the dashboard too.", yes: "Remove" }}
                        >
                          Remove
                        </Submit>
                      </ActionForm>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <Empty icon={ChartNoAxesColumn} title="No months yet">
            Add last month&apos;s numbers above to start their results.
          </Empty>
        )}
      </div>
    </>
  )
}

function ReportTab({ c }: { c: AdsClient }) {
  const r = c.report
  const who = firstOf(c)
  return (
    <Panel
      title="Written report"
      intro={`It leads ${who}'s dashboard once it's published. Save it as a draft first and check it on their dashboard, where only you can see it.`}
    >
      <div className="ad-actions mt-4">
        {!r ? (
          <Badge tone="wait">No report yet</Badge>
        ) : r.publishedAt ? (
          <Badge tone="done">On the dashboard since {when(r.publishedAt)}</Badge>
        ) : (
          <Badge tone="wait">Draft saved {when(r.savedAt)}, only you can see it</Badge>
        )}
        {r ? (
          <a className="ad-btn ad-btn--line" href={`/clients/${c.id}`} target="_blank" rel="noopener">
            <ExternalLink aria-hidden="true" />
            Check it
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
        {r ? (
          <ActionForm endpoint={endpoint(c)} action="delete-report">
            <Submit
              look="quiet"
              className="ad-btn--danger"
              busyText="Removing"
              confirm={{ title: "Remove this report?", body: "It leaves the dashboard too, and can't be brought back.", yes: "Remove" }}
            >
              Remove
            </Submit>
          </ActionForm>
        ) : null}
      </div>
      <ActionForm endpoint={endpoint(c)} action="report" className="ad-form">
        <Field id="report-json" label="The report, as JSON" hint="Paste the whole report. Saving again replaces the last one. Nothing is emailed.">
          {/* Keyed by when it was saved, so a new save shows here. */}
          <textarea
            key={r?.savedAt ?? "none"}
            id="report-json"
            name="json"
            className="ad-input min-h-60 font-mono"
            required
            spellCheck={false}
            defaultValue={r ? reportJson(r) : ""}
            aria-describedby="report-json-hint"
          />
        </Field>
        <Check name="publish">Show it to {who} now</Check>
        <Submit busyText="Saving" className="w-fit">
          Save report
        </Submit>
      </ActionForm>
    </Panel>
  )
}

function CheckupTab({ c }: { c: AdsClient }) {
  const a = c.audit ?? { summary: "", wins: [], findings: [], publishedAt: undefined, emailedAt: undefined }
  const statuses = Object.entries(FINDING_STATUS)
  return (
    <>
      {a.publishedAt && a.findings.length ? (
        <Panel title="Where each fix is up to" intro={`${capital(firstOf(c))} sees these on their dashboard as soon as you save.`}>
          <ActionForm endpoint={endpoint(c)} action="finding-status" className="ad-form">
            <ul className="ad-files">
              {a.findings.map((f) => (
                <li key={f.id} className="flex-wrap">
                  <label htmlFor={`status-${f.id}`} className="min-w-0 flex-[1_1_240px] font-semibold">
                    {f.title}
                  </label>
                  {/* Keyed by its value, so a saved change elsewhere shows here too. */}
                  <select key={f.status} id={`status-${f.id}`} name={`status-${f.id}`} className="ad-input !w-44" defaultValue={f.status}>
                    {statuses.map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
            <Submit busyText="Saving" className="w-fit">
              Save statuses
            </Submit>
          </ActionForm>
        </Panel>
      ) : null}
      <Panel title="Account check-up" intro="Write it for someone who has never opened Google Ads: no jargon, one idea at a time.">
        <div className="ad-actions mt-4">
          {a.publishedAt ? <Badge tone="done">On the dashboard since {when(a.publishedAt)}</Badge> : <Badge tone="wait">Draft, not on the dashboard</Badge>}
          {a.emailedAt ? <Badge tone="done">Emailed {when(a.emailedAt)}</Badge> : null}
          {a.summary ? <EmailPreview href={preview(c, "audit")}>Preview saved email</EmailPreview> : null}
        </div>
        <CheckupEditor
          // Start again when the saved wording changes, and only then: saving statuses above keeps
          // whatever is being typed here, and the editor takes the new statuses on by itself.
          key={JSON.stringify([a.summary, a.wins, a.findings.map((f) => [f.id, f.title, f.meaning, f.action])])}
          endpoint={endpoint(c)}
          summary={a.summary}
          wins={a.wins.join("\n")}
          findings={a.findings.map((f) => ({ key: f.id, ...f }))}
          statuses={statuses}
          published={Boolean(a.publishedAt)}
          first={firstOf(c)}
          hasEmail={Boolean(c.client.email)}
        />
      </Panel>
    </>
  )
}

function WelcomeTab({ c, link }: { c: AdsClient; link: string }) {
  return (
    <Panel title="Welcome email" intro="It introduces their dashboard and gives them the private link. Anyone with that link can see the dashboard, so only send it to them.">
      <div className="ad-actions mt-4">
        {c.welcomeSentAt ? <Badge tone="done">Sent {when(c.welcomeSentAt)}</Badge> : <Badge tone="wait">Not sent yet</Badge>}
      </div>
      <p className="mt-4 rounded-sk-button bg-sk-bg px-4 py-3 break-all">{link}</p>
      <div className="ad-actions mt-4">
        <ActionForm endpoint={endpoint(c)} action="welcome">
          <Submit
            busyText="Sending"
            disabled={!c.client.email}
            confirm={{
              title: `Email the welcome and dashboard link to ${firstOf(c)}?`,
              body: `It goes to ${c.client.email} now.${c.welcomeSentAt ? ` It was already sent ${when(c.welcomeSentAt)}.` : ""}`,
              yes: "Send the email",
            }}
          >
            {c.welcomeSentAt ? "Send it again" : "Send the welcome email"}
          </Submit>
        </ActionForm>
        <EmailPreview href={preview(c, "welcome")}>Preview email</EmailPreview>
      </div>
      {c.client.email ? null : <p className="ad-muted mt-3">Add their email under Details first.</p>}
    </Panel>
  )
}

function DetailsTab({ c }: { c: AdsClient }) {
  return (
    <Panel title="Details">
      <ActionForm endpoint={endpoint(c)} action="details" className="ad-form">
        <div className="ad-fields ad-fields--2">
          <Field id="d-business" label="Business">
            <input id="d-business" name="business" className="ad-input" defaultValue={c.client.business} required maxLength={160} />
          </Field>
          <Field id="d-name" label="Contact name">
            <input id="d-name" name="name" className="ad-input" defaultValue={c.client.name} required maxLength={120} />
          </Field>
          <Field id="d-email" label="Email">
            <input id="d-email" name="email" type="email" className="ad-input" defaultValue={c.client.email} maxLength={200} />
          </Field>
          <Field id="d-website" label="Website">
            <input id="d-website" name="website" className="ad-input" defaultValue={c.client.website} maxLength={200} />
          </Field>
        </div>
        <div className="ad-fields ad-fields--3">
          <Field id="d-fee" label="Monthly fee, NZD">
            <input id="d-fee" name="fee" className="ad-input" inputMode="decimal" defaultValue={c.fee / 100} />
          </Field>
          <Field id="d-start" label="Start date">
            <input id="d-start" name="startDate" type="date" className="ad-input" defaultValue={c.startDate} />
          </Field>
          <Field id="d-stage" label="Stage on the dashboard">
            <select key={c.stage} id="d-stage" name="stage" className="ad-input" defaultValue={c.stage}>
              {CLIENT_STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field id="d-headline" label="Top line on their dashboard" hint="Where things stand, in one plain sentence. Update it as things change.">
          <textarea id="d-headline" name="headline" className="ad-input" maxLength={400} defaultValue={c.headline || ""} aria-describedby="d-headline-hint" />
        </Field>
        <div className="ad-fields ad-fields--2">
          <Field id="d-goal" label="Their goal">
            <input id="d-goal" name="goal" className="ad-input" defaultValue={c.goal} maxLength={300} />
          </Field>
          <Field id="d-word" label="What counts as a result" hint="One word: booking, enquiry, lead, call">
            <input id="d-word" name="leadWord" className="ad-input" defaultValue={leadWordOf(c)} maxLength={20} aria-describedby="d-word-hint" />
          </Field>
        </div>
        <Field id="d-scope" label="What the fee covers" hint="One per line. Shown in the welcome email and on the dashboard.">
          <textarea id="d-scope" name="scope" className="ad-input" defaultValue={c.scope.join("\n")} aria-describedby="d-scope-hint" />
        </Field>
        <Field id="d-note" label="Welcome email note" hint="What you need from them first.">
          <textarea id="d-note" name="welcomeNote" className="ad-input" maxLength={600} defaultValue={c.welcomeNote} aria-describedby="d-note-hint" />
        </Field>
        <Check name="weeklyEmails" defaultChecked={c.weeklyEmails}>
          Email {firstOf(c)} their changes every Monday
        </Check>
        <Submit busyText="Saving" className="w-fit">
          Save details
        </Submit>
      </ActionForm>
    </Panel>
  )
}

export default async function ClientPage({ params, searchParams }: Props) {
  const { id } = await params
  if (!isClientId(id)) notFound()
  await requireAdmin(`/admin/clients/${id}`)
  const c = await client(id)
  if (!c) notFound()

  const next = clientNextStep(c)
  const row = clientRow(c)
  const asked = one((await searchParams).tab) as ClientTab
  const link = `${siteOrigin()}${clientDashboardHref(c.id, c.key)}`

  const tabs: WorkTab[] = [
    { id: "changes", label: "Changes", count: c.updates.length, content: <ChangesTab c={c} /> },
    { id: "report", label: "Report", content: <ReportTab c={c} /> },
    { id: "numbers", label: "Numbers", count: c.months.length, content: <NumbersTab c={c} /> },
    { id: "checkup", label: "Check-up", content: <CheckupTab c={c} /> },
    { id: "welcome", label: "Welcome email", content: <WelcomeTab c={c} link={link} /> },
    { id: "details", label: "Details", content: <DetailsTab c={c} /> },
  ]

  return (
    <div className="ad-page">
      <PageHead
        title={row.title}
        back={{ href: "/admin/clients", label: "Clients" }}
        sub={
          <>
            <Badge tone={row.stage.tone}>{row.stage.label}</Badge>
            <span>{nzd(c.fee)} a month</span>
            <span>Started {dayLabel(c.startDate)}</span>
          </>
        }
      >
        <a className="ad-btn ad-btn--line" href={clientDashboardHref(c.id, c.key)} target="_blank" rel="noopener">
          <ExternalLink aria-hidden="true" />
          Dashboard
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <CopyButton text={link}>Copy dashboard link</CopyButton>
        {c.client.email ? (
          <a className="ad-btn ad-btn--line" href={`mailto:${c.client.email}`}>
            <Mail aria-hidden="true" />
            Email {firstOf(c)}
          </a>
        ) : null}
      </PageHead>

      <WorkRecord
        label="Client sections"
        tabs={tabs}
        initial={CLIENT_TABS.includes(asked) ? asked : next.tab}
        next={next}
        rail={
          <Panel title="At a glance">
            <Facts
              items={[
                [
                  "Contact",
                  <>
                    {c.client.name}
                    {"\n"}
                    {c.client.email ? (
                      <a href={`mailto:${c.client.email}`} className="ad-link">
                        {c.client.email}
                      </a>
                    ) : (
                      "No email yet"
                    )}
                  </>,
                ],
                ["Website", c.client.website || "Not added"],
                ["Goal", c.goal || "Not added"],
                ["Top line", c.headline || "Not written yet"],
                ["Welcome", c.welcomeSentAt ? `Sent ${when(c.welcomeSentAt)}` : "Not sent"],
                ["Check-up", c.audit?.publishedAt ? `Published ${when(c.audit.publishedAt)}` : c.audit ? "Draft" : "Not started"],
                ["Mondays", c.weeklyEmails ? "Update emails on" : "Update emails off"],
              ]}
            />
          </Panel>
        }
      />
    </div>
  )
}
