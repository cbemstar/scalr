/** /admin/renders/<id> — one job: its images, comments, money and files. */
import { ExternalLink, Images, Mail, MessageCircle } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"

import { ActionForm, Submit } from "@/components/admin/action-form"
import { CopyButton } from "@/components/admin/copy-button"
import { PublishPreviews } from "@/components/admin/publish-previews"
import { Badge, Check, Empty, Facts, Field, PageHead, Panel } from "@/components/admin/ui"
import { UploadRenders } from "@/components/admin/upload-renders"
import { WorkRecord, type WorkTab } from "@/components/admin/work-tabs"
import { rendersPreviewHref } from "@/content/v4/renders"
import { ago, JOB_STATUS, JOB_TABS, jobActivity, jobBalance, jobStages, nextStep, packName, received, totalOf, when, type JobTab } from "@/lib/v4/admin-jobs"
import { one, requireAdmin, signedIn } from "@/lib/v4/admin-page"
import { seenJob } from "@/lib/v4/admin-data"
import { DEFAULT_VIEWS } from "@/lib/v4/render-drafts"
import { driveConfigured, driveFolderUrl, loadDriveToken, needsHandover, WORKING_KEEP_DAYS } from "@/lib/v4/render-drive"
import { stripeConfigured, stripeTestMode } from "@/lib/v4/render-stripe"
import {
  belowFourK,
  DEPOSIT_PACKS,
  firstName,
  formatNzd,
  geminiConfigured,
  isPaid,
  loadJob,
  pixelSize,
  RENDER_COMMENT_MAX,
  siteOrigin,
  sourceLine,
  type RenderJob,
} from "@/lib/v4/renders"

/** One read of the job for the page and its title. */
const job = cache(loadJob)

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const j = (await signedIn()) ? (seenJob(id) ?? (await job(id))) : null
  return { title: j ? j.client.business || j.client.name : "Render job" }
}

const DEFAULT_MESSAGE = "Here are your previews. Tell me what you'd like changed, or approve them to unlock the full-resolution files."
const dollars = (cents: number | undefined) => (cents ? String(cents / 100) : "")
const endpoint = (j: RenderJob) => `/api/renders/admin?job=${j.id}`
/** The name used in buttons and labels. */
const firstOf = (j: RenderJob) => {
  const name = firstName(j.client.name)
  return name === "there" ? "the client" : name
}

function ImagesTab({ j }: { j: RenderJob }) {
  const total = totalOf(j)
  const canDraft = geminiConfigured()
  return (
    <>
      <Panel
        title="Pick and publish previews"
        intro={
          j.drafts.length
            ? "Tick the images the client should see. They get them watermarked, on their own private page."
            : undefined
        }
      >
        {j.drafts.length ? (
          <PublishPreviews
            // Start again from what's saved when the published set changes. New drafts just join the grid.
            key={j.previews.map((p) => p.pathname).join("|")}
            jobId={j.id}
            first={firstOf(j)}
            drafts={j.drafts.map((d, index) => ({
              index,
              label: d.label,
              size: pixelSize(d),
              needs4k: Boolean(belowFourK(d)),
              picked: j.previews.some((p) => p.pathname === d.pathname),
            }))}
            price={dollars(total)}
            priceLocked={isPaid(j)}
            depositNote={j.deposit?.paidAt ? `The client pays this less their ${formatNzd(j.deposit.amount)} deposit.` : ""}
            paymentUrl={j.paymentUrl || process.env.RENDERS_DEFAULT_PAYMENT_URL || ""}
            stripeReady={stripeConfigured()}
            message={j.message || DEFAULT_MESSAGE}
            hasPreviews={j.previews.length > 0}
          />
        ) : (
          <Empty icon={Images} title="No images yet">
            Upload your finished renders or make AI drafts below. They appear here, ready to tick and publish.
          </Empty>
        )}
      </Panel>
      <div className="grid items-start gap-3 min-[640px]:grid-cols-2">
        <Panel title="Upload your renders" intro="Clients download exactly what you upload, so use full size.">
          <UploadRenders jobId={j.id} />
        </Panel>
        <Panel title="Make AI drafts" intro={canDraft ? "Gemini works from the client's plans and notes." : undefined}>
          {canDraft ? null : <p className="ad-note-text mt-4">GEMINI_API_KEY isn&apos;t set on this deployment, so drafting is off.</p>}
          <ActionForm endpoint={endpoint(j)} action="draft" className="ad-form">
            <Field id="views" label="Views, one per line" hint="Up to 6">
              <textarea id="views" name="views" className="ad-input" defaultValue={DEFAULT_VIEWS.join("\n")} aria-describedby="views-hint" />
            </Field>
            <Field id="note" label="Extra direction (optional)">
              <input id="note" name="note" className="ad-input" maxLength={1000} placeholder="Dusk light, darker cladding" />
            </Field>
            <Submit look="line" busyText="Making drafts, keep this page open" disabled={!canDraft} className="w-fit">
              Make drafts
            </Submit>
          </ActionForm>
        </Panel>
      </div>
    </>
  )
}

function CommentsTab({ j }: { j: RenderJob }) {
  const about = (pathname: string) => {
    const i = j.previews.findIndex((p) => p.pathname === pathname)
    return i >= 0 ? `Image ${i + 1}, ${j.previews[i].label}` : ""
  }
  const comments = j.comments ?? []
  return (
    <Panel title="Comments" intro={j.approvedAt ? `Previews approved ${when(j.approvedAt)}.` : undefined}>
      {comments.length ? (
        <ol className="ad-thread mt-4">
          {comments.map((c) => (
            <li key={c.id} className="ad-comment" data-from={c.from}>
              <span className="ad-muted ad-small">
                <b className="font-semibold text-sk-ink">{c.from === "client" ? j.client.name : "You"}</b>, {when(c.at)}
                {about(c.image) ? `. ${about(c.image)}` : ""}
              </span>
              <p>{c.text}</p>
            </li>
          ))}
        </ol>
      ) : (
        <Empty icon={MessageCircle} title="No comments yet">
          Anything {firstOf(j)} writes on their review page shows here.
        </Empty>
      )}
      <ActionForm endpoint={endpoint(j)} action="reply" reset className="ad-form">
        {j.previews.length ? (
          <Field id="image" label="Reply about">
            <select key={comments.at(-1)?.id ?? "none"} id="image" name="image" className="ad-input" defaultValue={comments.at(-1)?.from === "client" ? comments.at(-1)!.image : ""}>
              <option value="">The whole job</option>
              {j.previews.map((p, i) => (
                <option key={p.pathname} value={p.pathname}>
                  Image {i + 1}: {p.label}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field id="text" label="Your reply">
          <textarea id="text" name="text" className="ad-input" maxLength={RENDER_COMMENT_MAX} required />
        </Field>
        <Check name="notify" defaultChecked>
          Email {firstOf(j)} that you replied
        </Check>
        <Submit busyText="Posting" className="w-fit">
          Post reply
        </Submit>
      </ActionForm>
    </Panel>
  )
}

function MoneyTab({ j }: { j: RenderJob }) {
  const total = totalOf(j)
  const got = received(j)
  const d = j.deposit
  const paid = isPaid(j)
  return (
    <>
      <Panel title="Money">
        <Facts
          items={[
            ["Price", total ? <b className="ad-num font-semibold">{formatNzd(total)}</b> : "Not set"],
            ["Deposit", d ? `${formatNzd(d.amount)}, ${d.paidAt ? `paid ${when(d.paidAt)}` : `asked ${when(d.requestedAt)}, not paid yet`}` : "None"],
            ["Received", got.test ? `${formatNzd(got.amount)}, including test payments` : formatNzd(got.amount)],
            ["Balance", paid ? "Nothing owing" : <span className="ad-num">{formatNzd(jobBalance(j))}</span>],
            [
              "Paid",
              j.paidAt
                ? j.paidVia === "stripe"
                  ? `${when(j.paidAt)} by card${j.payment?.livemode === false ? " (test)" : ""}`
                  : `${when(j.paidAt)}, marked by you`
                : "Not yet",
            ],
            ["Checkout", stripeConfigured() ? (stripeTestMode() ? "Stripe, in test mode" : "Stripe, live") : "Stripe isn't set up, so the fallback link is used"],
          ]}
        />
      </Panel>
      {paid ? null : d?.paidAt ? null : (
        <Panel
          title={d ? "Change the deposit" : "Ask for a deposit"}
          intro={
            DEPOSIT_PACKS.includes(j.pack)
              ? "Your terms take 50% up front on this pack. Confirm the brief first, then ask for it here."
              : `${packName(j.pack)} pays everything on approval, so skip this unless you've agreed a deposit.`
          }
        >
          <ActionForm endpoint={endpoint(j)} action="deposit" className="ad-form">
            <div className="ad-fields ad-fields--2">
              <Field id="total" label="Total price, NZD">
                <input key={dollars(total)} id="total" name="total" className="ad-input" inputMode="decimal" defaultValue={dollars(total)} placeholder="2490" required />
              </Field>
              <Field id="deposit" label="Deposit, NZD">
                <input
                  key={`${dollars(total)}:${dollars(d?.amount)}`}
                  id="deposit"
                  name="deposit"
                  className="ad-input"
                  inputMode="decimal"
                  defaultValue={dollars(d?.amount ?? (total ? Math.round(total / 2) : undefined))}
                  placeholder="1245"
                  required
                />
              </Field>
            </div>
            <Check name="notify" defaultChecked>
              Email {firstOf(j)} a link to pay it
            </Check>
            <Submit busyText="Asking" className="w-fit">
              {d ? "Update the deposit" : "Ask for the deposit"}
            </Submit>
          </ActionForm>
        </Panel>
      )}
      {paid ? null : (
        <Panel title="Paid another way?" intro="Card payments mark themselves. Use this only for money that came in outside Stripe, such as a bank transfer.">
          <ActionForm endpoint={endpoint(j)} action="status" className="ad-form">
            <Submit
              look="line"
              name="status"
              value="paid"
              busyText="Marking"
              className="w-fit"
              confirm={{ title: "Mark this job paid?", body: "Only do this for money that came in outside Stripe. It unlocks the client's downloads.", yes: "Mark paid" }}
            >
              Mark paid
            </Submit>
          </ActionForm>
        </Panel>
      )}
    </>
  )
}

function FilesTab({ j }: { j: RenderJob }) {
  const paid = isPaid(j)
  const drive = driveConfigured()
  const d = j.drive
  const missing4k = j.previews.some((p) => !p.fourK)
  const allInDrive = j.previews.length > 0 && j.previews.every((p) => p.delivery)
  const clearOn = j.paidAt && !d?.workingClearedAt ? new Date(+new Date(j.paidAt) + WORKING_KEEP_DAYS * 86400000).toISOString() : ""
  const notes = [
    d?.workingClearedAt
      ? `Plans and drafts moved to Drive ${when(d.workingClearedAt)}.`
      : drive && clearOn
        ? `Plans and drafts stay in Vercel until about ${when(clearOn)}, for change requests, then move to Drive.`
        : "",
    d?.archivedAt ? `Archived to Drive ${when(d.archivedAt)}.` : "",
    d?.missing?.length ? `${d.missing.length} file${d.missing.length === 1 ? " was" : "s were"} already gone from Vercel before Drive was set up.` : "",
  ].filter(Boolean)

  return (
    <>
      <Panel
        title="Client's files"
        intro={
          paid
            ? "Images below 4K are made larger by Gemini from the approved image, about US$0.11 each. Check them against the preview, since that can shift small details."
            : "The 4K files are made once the job is paid. Then they go to Google Drive for the client to download."
        }
      >
        {paid && j.previews.length ? (
          <>
            <ul className="ad-files mt-4">
              {j.previews.map((p, i) => (
                <li key={p.pathname} className="flex-wrap">
                  <span className="min-w-0">
                    <b className="font-semibold">Image {i + 1}</b>, {p.label}
                    {p.fourK?.width && p.fourK.height ? (
                      <span className="ad-muted ad-small block">
                        {p.fourK.width} × {p.fourK.height}
                        {p.fourK.pathname === p.pathname ? ", already 4K" : ""}
                      </span>
                    ) : null}
                  </span>
                  <span className="ad-actions">
                    <Badge tone={p.fourK ? "done" : "wait"}>{p.fourK ? "4K ready" : "4K not made"}</Badge>
                    {drive ? <Badge tone={p.delivery ? "done" : "wait"}>{p.delivery ? "In Drive" : "Not in Drive"}</Badge> : null}
                  </span>
                </li>
              ))}
            </ul>
            <div className="ad-actions mt-4">
              {missing4k ? (
                <ActionForm endpoint={endpoint(j)} action="make-4k">
                  <Submit busyText="Making 4K files, keep this page open">Make missing 4K files</Submit>
                </ActionForm>
              ) : null}
              {drive && (needsHandover(j) || !allInDrive) ? (
                <ActionForm endpoint={endpoint(j)} action="drive">
                  <Submit look="line" busyText="Copying to Drive">
                    Copy to Drive now
                  </Submit>
                </ActionForm>
              ) : null}
            </div>
          </>
        ) : null}
        {d?.folderId || d?.deliveryFolderId ? (
          <div className="ad-actions mt-4">
            {d.folderId ? (
              <a className="ad-btn ad-btn--line" href={driveFolderUrl(d.folderId)} target="_blank" rel="noopener">
                <ExternalLink aria-hidden="true" />
                Job folder in Drive
              </a>
            ) : null}
            {d.deliveryFolderId ? (
              <a className="ad-btn ad-btn--line" href={driveFolderUrl(d.deliveryFolderId)} target="_blank" rel="noopener">
                <ExternalLink aria-hidden="true" />
                Client&apos;s folder (anyone with the link)
              </a>
            ) : null}
          </div>
        ) : null}
        {!drive && paid ? <p className="ad-note-text mt-4">Google Drive isn&apos;t connected, so the client downloads from Vercel. Connect it on the Storage page.</p> : null}
        {notes.length ? <p className="ad-muted ad-small mt-4">{notes.join(" ")}</p> : null}
      </Panel>
      <Panel
        title={j.status === "delivered" ? "Delivered" : "Finish the job"}
        intro={j.status === "delivered" ? "The job is closed. The client can still comment and download." : "Mark it delivered once the client has their files."}
      >
        {j.status === "delivered" ? null : (
          <ActionForm endpoint={endpoint(j)} action="status" className="ad-form">
            <Submit
              name="status"
              value="delivered"
              look={paid ? "ink" : "line"}
              busyText="Marking"
              className="w-fit"
              confirm={{
                title: "Mark this job delivered?",
                body: paid ? undefined : "It isn't paid yet. This also marks it paid outside Stripe and unlocks the client's downloads.",
                yes: "Mark delivered",
              }}
            >
              Mark delivered
            </Submit>
          </ActionForm>
        )}
      </Panel>
    </>
  )
}

export default async function JobPage({ params, searchParams }: Props) {
  const { id } = await params
  if (!/^[0-9]{8}-[0-9a-f]{8}$/.test(id)) notFound()
  await requireAdmin(`/admin/renders/${id}`)
  const [j] = await Promise.all([job(id), loadDriveToken()])
  if (!j) notFound()

  const next = nextStep(j)
  const asked = one((await searchParams).tab) as JobTab
  const status = JOB_STATUS[j.status] ?? { label: j.status, tone: "plain" as const }
  const title = j.client.business || j.client.name
  const preview = `${siteOrigin()}${rendersPreviewHref(j.id, j.key)}`
  const mail = `mailto:${j.client.email}?subject=${encodeURIComponent(`Your ${packName(j.pack)} renders`)}`

  const tabs: WorkTab[] = [
    { id: "images", label: "Images", count: j.drafts.length, content: <ImagesTab j={j} /> },
    { id: "comments", label: "Comments", count: j.comments?.length, content: <CommentsTab j={j} /> },
    { id: "money", label: "Money", content: <MoneyTab j={j} /> },
    { id: "files", label: "Files", content: <FilesTab j={j} /> },
  ]

  return (
    <div className="ad-page">
      <PageHead
        title={title}
        back={{ href: "/admin/renders", label: "Renders" }}
        sub={
          <>
            <Badge tone={status.tone}>{status.label}</Badge>
            <span>{packName(j.pack)}</span>
            <span>Job {j.id}</span>
            <span>Updated {ago(j.updatedAt).toLowerCase()}</span>
          </>
        }
      >
        <a className="ad-btn ad-btn--line" href={preview} target="_blank" rel="noopener">
          <ExternalLink aria-hidden="true" />
          Client page
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <CopyButton text={preview}>Copy client link</CopyButton>
        <a className="ad-btn ad-btn--line" href={mail}>
          <Mail aria-hidden="true" />
          Email {firstOf(j)}
        </a>
      </PageHead>

      <ol className="ad-stages" aria-label="Where the job is up to">
        {jobStages(j).map((s) => (
          <li key={s.label} className="ad-stage" data-state={s.done ? "done" : s.current ? "current" : "todo"} aria-current={s.current ? "step" : undefined}>
            <span>
              {s.current ? <span className="min-[810px]:hidden">Next: </span> : null}
              {s.label}
              <span className="sr-only">{s.done ? ", done" : s.current ? ", up next" : ", not yet"}</span>
            </span>
          </li>
        ))}
      </ol>

      <WorkRecord
        label="Job sections"
        tabs={tabs}
        initial={JOB_TABS.includes(asked) ? asked : next.tab}
        next={next}
        rail={
          <>
            <Panel title="Brief">
              <Facts
                items={[
                  [
                    "Client",
                    <>
                      {j.client.name}
                      {"\n"}
                      <a href={`mailto:${j.client.email}`} className="ad-link">
                        {j.client.email}
                      </a>
                    </>,
                  ],
                  ["Notes", j.notes || "None"],
                  ["Plans", j.files.map((f) => f.name).join("\n") || "None"],
                  ["Came from", sourceLine(j.source)],
                  [
                    "Terms",
                    j.termsAcceptedAt
                      ? `Agreed ${when(j.termsAcceptedAt)} (version ${j.termsVersion || "not recorded"}), buying for a business`
                      : "Ordered before the terms tick box",
                  ],
                ]}
              />
            </Panel>
            <Panel title="Activity">
              <ol className="ad-timeline mt-4">
                {jobActivity(j)
                  .slice(0, 12)
                  .map((e, i) => (
                    <li key={`${e.at}-${i}`}>
                      {e.text}
                      <time dateTime={e.at}>{e.label}</time>
                    </li>
                  ))}
              </ol>
            </Panel>
          </>
        }
      />
    </div>
  )
}
