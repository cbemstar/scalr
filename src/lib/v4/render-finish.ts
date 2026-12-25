/**
 * What happens to a render job after payment, and the daily storage tidy (Vercel Cron, see
 * vercel.json and /api/renders/tidy).
 */
import { makeFourK, needsFourK } from "./render-4k"
import {
  archiveJob,
  BLOB_WARN_SHARE,
  blobLimitBytes,
  countStorage,
  driveConfigured,
  loadDriveToken,
  driveFolderUrl,
  ensureRoot,
  handoverToDrive,
  markWarned,
  mb,
  needsArchive,
  needsHandover,
  needsWorkingClear,
  STALE_DAYS,
  WORKING_KEEP_DAYS,
} from "./render-drive"
import { isPaid, loadJob, sendEmail, siteOrigin, type RenderJob } from "./renders"

const DAY = 24 * 60 * 60 * 1000

/** After payment: make the 4K files, then hand everything over to Drive. */
export async function finishPaidJob(id: string) {
  await loadDriveToken()
  const job = await loadJob(id)
  if (job && needsFourK(job)) await makeFourK(id)
  const fresh = await loadJob(id)
  if (fresh && needsHandover(fresh)) return handoverToDrive(id)
  return null
}

/** Runs finishPaidJob for background use (after()), logging instead of throwing. */
export const finishPaidJobQuietly = (id: string) => finishPaidJob(id).catch((err) => console.error("Render finish error", err))

/**
 * Daily: finish any 4K or Drive handover that didn't complete, clear plans and drafts of jobs
 * paid over 30 days ago, archive unpaid jobs left for 60 days, then recount storage and email
 * Karan (at most weekly) when it's past 70% of the limit.
 */
export async function tidyRenders(jobs: RenderJob[]) {
  const log: string[] = []
  const now = Date.now()
  await loadDriveToken()
  if (driveConfigured()) {
    try {
      log.push(`Drive connected: ${driveFolderUrl((await ensureRoot()).id)}`)
    } catch (err) {
      log.push(`Drive not reachable: ${err instanceof Error ? err.message : String(err)}`)
      return { state: await countStorage(), log }
    }
  }
  for (const job of jobs) {
    try {
      if (isPaid(job)) {
        if (needsFourK(job) || needsHandover(job)) {
          await finishPaidJob(job.id)
          log.push(`${job.id}: 4K and Drive handover retried`)
        }
        const fresh = (await loadJob(job.id)) ?? job
        const paidAt = fresh.paidAt ? +new Date(fresh.paidAt) : now
        if (driveConfigured() && needsWorkingClear(fresh) && now - paidAt > WORKING_KEEP_DAYS * DAY) {
          log.push(`${job.id}: ${await archiveJob(fresh, "working")} plan and draft file(s) moved to Drive`)
        }
      } else if (driveConfigured() && needsArchive(job) && now - +new Date(job.updatedAt) > STALE_DAYS * DAY) {
        log.push(`${job.id}: unpaid for ${STALE_DAYS}+ days, ${await archiveJob(job, "all")} file(s) moved to Drive`)
      }
    } catch (err) {
      log.push(`${job.id}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  const state = await countStorage()
  const share = state.bytes / blobLimitBytes()
  if (share >= BLOB_WARN_SHARE && (!state.warnedAt || now - +new Date(state.warnedAt) > 7 * DAY)) {
    const to = process.env.RENDERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "karan@scalr.co.nz"
    const line = `Vercel storage is at ${mb(state.bytes)} of ${mb(blobLimitBytes())} (${Math.round(share * 100)}%).`
    const next = driveConfigured()
      ? "Finished jobs already move to Google Drive, so the rest is jobs still in progress and other site files."
      : "Google Drive isn't connected yet, so finished jobs are still kept in Vercel."
    const admin = `${siteOrigin()}/api/renders/admin`
    const sent = await sendEmail({
      to,
      subject: "Scalr: Vercel storage is past 70%",
      text: `${line}\n\n${next}\n\n${admin}`,
      html: `<p>${line}</p><p>${next}</p><p><a href="${admin}">Open the renders admin</a></p>`,
    })
    if (sent) await markWarned(state)
    log.push(`storage warning ${sent ? "sent" : "not sent"}`)
  }
  return { state, log }
}
