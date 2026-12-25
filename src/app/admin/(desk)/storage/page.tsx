/** /admin/storage — space used in Vercel, Google Drive, and the live payment test. */
import type { Metadata } from "next"

import { ActionForm, Submit } from "@/components/admin/action-form"
import { Badge, PageHead, Panel } from "@/components/admin/ui"
import { ago } from "@/lib/v4/admin-jobs"
import { one, requireAdmin } from "@/lib/v4/admin-page"
import {
  BLOB_WARN_SHARE,
  blobLimitBytes,
  driveClientConfigured,
  driveConfigured,
  loadDriveToken,
  mb,
  STALE_DAYS,
  storageState,
  WORKING_KEEP_DAYS,
} from "@/lib/v4/render-drive"
import { stripeConfigured, stripeTestMode } from "@/lib/v4/render-stripe"
import { blobConfigured } from "@/lib/v4/renders"

export const metadata: Metadata = { title: "Storage" }

/** What Google's connect page came back with (api/renders/drive-connect). */
const DRIVE_SAYS: Record<string, string> = {
  connected: "Google Drive is connected. Press Run the tidy now to check it: a Scalr Renders folder appears in your Drive.",
  refused: "Google Drive wasn't connected, because access wasn't allowed on Google's page.",
  "no-permission": "Google Drive wasn't connected: tick the Drive permission on Google's page and try again.",
  expired: "That Google sign-in took too long or came from another tab. Press Connect Google Drive again.",
  "no-client": "Add GOOGLE_DRIVE_CLIENT_ID and GOOGLE_DRIVE_CLIENT_SECRET in Vercel first.",
  failed: "Google didn't return access. Check the redirect address on the Google client, then try again.",
  "signed-out": "You were signed out while connecting. Press Connect Google Drive again.",
}

const ENDPOINT = "/api/renders/admin"

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function StoragePage({ searchParams }: Props) {
  await requireAdmin("/admin/storage")
  const said = one((await searchParams).drive)
  const [storage] = await Promise.all([
    blobConfigured() ? storageState().catch(() => null) : null,
    // Just connected: read the new access again, not what this server remembers.
    loadDriveToken(said === "connected"),
  ])
  const limit = blobLimitBytes()
  const share = storage ? storage.bytes / limit : 0
  const connected = driveConfigured()
  const canConnect = driveClientConfigured()

  return (
    <div className="ad-page">
      <PageHead title="Storage" />
      {Object.hasOwn(DRIVE_SAYS, said) ? (
        <p role="status" className="ad-note-text">
          {DRIVE_SAYS[said]}
        </p>
      ) : null}

      <div className="grid items-start gap-4 min-[1000px]:grid-cols-2">
        <Panel title="Vercel storage">
          <p className="mt-4 text-[28px] leading-none font-semibold tracking-tight">
            {storage ? mb(storage.bytes) : "Not counted yet"}
            {storage ? <span className="ad-muted ml-1.5 text-[15px] font-medium tracking-normal"> of {mb(limit)}</span> : null}
          </p>
          {storage ? (
            <>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-sk-bg" aria-hidden="true">
                <div
                  className={share >= BLOB_WARN_SHARE ? "h-full rounded-full bg-sk-error" : "h-full rounded-full bg-sk-ink"}
                  style={{ width: `${Math.min(Math.max(share * 100, 1), 100)}%` }}
                />
              </div>
              <p className="ad-muted ad-small mt-3">
                {storage.files} file{storage.files === 1 ? "" : "s"}, counted {ago(storage.countedAt).toLowerCase()}
              </p>
              {share >= BLOB_WARN_SHARE ? <p className="mt-3 font-semibold">Over {Math.round(BLOB_WARN_SHARE * 100)}% of the space is used.</p> : null}
            </>
          ) : null}
          <ActionForm endpoint={ENDPOINT} action="storage" className="ad-form">
            <Submit look="line" busyText="Counting" className="w-fit">
              Count again
            </Submit>
          </ActionForm>
        </Panel>

        <Panel title="Google Drive">
          <div className="mt-3">
            {connected ? <Badge tone="done">Connected</Badge> : <Badge tone="alert">Not connected</Badge>}
          </div>
          <p className="ad-muted mt-3">
            {connected
              ? `A tidy runs every day. Paid jobs go to Drive, plans and drafts leave Vercel ${WORKING_KEEP_DAYS} days after payment, and unpaid jobs after ${STALE_DAYS} quiet days.`
              : canConnect
                ? "Sign in with your Google account and allow access. Paid jobs then move out of Vercel by themselves."
                : "Add the Google client ID and secret in Vercel (docs/renders/google-drive.md), then a connect button appears here."}
          </p>
          <div className="ad-actions mt-4">
            {connected ? (
              <ActionForm endpoint={ENDPOINT} action="tidy">
                <Submit look="line" busyText="Tidying">
                  Run the tidy now
                </Submit>
              </ActionForm>
            ) : null}
            {canConnect ? (
              // Plain link: it leaves for Google, so it must never be prefetched.
              <a href="/api/renders/drive-connect" className={connected ? "ad-btn ad-btn--quiet" : "ad-btn ad-btn--ink"}>
                {connected ? "Reconnect" : "Connect Google Drive"}
              </a>
            ) : null}
          </div>
        </Panel>

        <Panel
          title="Payment test"
          intro="Makes a private NZ$1 job and opens its review page, so you can pay it through the real checkout. Refund it in Stripe afterwards."
        >
          <div className="mt-3">
            {stripeConfigured() ? (
              stripeTestMode() ? (
                <Badge tone="work">Stripe is in test mode</Badge>
              ) : (
                <Badge tone="done">Stripe is live</Badge>
              )
            ) : (
              <Badge tone="alert">Stripe isn&apos;t set up</Badge>
            )}
          </div>
          <ActionForm endpoint={ENDPOINT} action="payment-test" className="ad-form">
            <Submit
              look="line"
              busyText="Making the job"
              className="w-fit"
              confirm={{ title: "Make a NZ$1 test job and open its payment page?", yes: "Make the test job" }}
            >
              Make a $1 payment test
            </Submit>
          </ActionForm>
        </Panel>
      </div>
    </div>
  )
}
