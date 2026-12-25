/**
 * Reads jobs and clients for the admin pages while keeping Vercel Blob use low. Every record is
 * read from storage once, then kept in this server's memory until storage says it has changed, so
 * opening a list costs one listing plus only the records that are new. Read-only: anything that
 * saves a job or client loads its own fresh copy (loadJob, loadClient).
 */
import { cache } from "react"
import { list } from "@vercel/blob"

import { loadClient, type AdsClient } from "@/lib/v4/clients"
import { blobConfigured, loadJob, type RenderJob } from "@/lib/v4/renders"

type Kept = { stamp: string; value: unknown }
const store = globalThis as typeof globalThis & { __scalrAdminRecords?: Map<string, Kept> }
const kept = (store.__scalrAdminRecords ??= new Map())

export type Records<T> = {
  items: T[]
  /** Records that are in storage but couldn't be read just now. */
  failed: number
  /** Older records left out because of the limit. */
  older: number
}

/**
 * How long to wait on storage. Left alone, its client retries for minutes while the page shows
 * nothing, so a list that's stuck becomes the "Try again" page and a stuck record is counted as unread.
 */
const PATIENCE_MS = 10_000
const LATE = Symbol("late")
const inTime = <T,>(work: Promise<T>) =>
  new Promise<T | typeof LATE>((resolve, reject) => {
    const t = setTimeout(() => resolve(LATE), PATIENCE_MS)
    work.then(resolve, reject).finally(() => clearTimeout(t))
  })

async function readAll<T>(prefix: string, load: (id: string) => Promise<T | null>, limit: number): Promise<Records<T>> {
  if (!blobConfigured()) return { items: [], failed: 0, older: 0 }
  const stop = new AbortController()
  const found = await inTime(list({ prefix, limit: 1000, abortSignal: stop.signal }))
  if (found === LATE) {
    stop.abort()
    throw new Error(`Storage didn't answer for ${prefix}`)
  }
  const { blobs } = found
  const records = blobs.filter((b) => b.pathname.endsWith(".json"))
  const newest = records.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, limit)
  let failed = 0
  const items = await Promise.all(
    newest.map(async (b) => {
      const stamp = `${+new Date(b.uploadedAt)}:${b.size}`
      const have = kept.get(b.pathname)
      if (have?.stamp === stamp) return have.value as T
      const read = await inTime(load(b.pathname.slice(prefix.length, -".json".length)))
      const value = read === LATE ? null : read
      if (value) kept.set(b.pathname, { stamp, value })
      else failed++
      return value
    })
  )
  return { items: items.filter((v) => v !== null) as T[], failed, older: records.length - newest.length }
}

/**
 * A record as the last list saw it, without reading storage. For page titles: Next asks for those
 * ahead of time for every link in view, which would otherwise read each job on the list again.
 */
export const seenJob = (id: string) => kept.get(`renders/jobs/${id}.json`)?.value as RenderJob | undefined
export const seenClient = (id: string) => kept.get(`clients/accounts/${id}.json`)?.value as AdsClient | undefined

export const adminJobs = cache(() => readAll<RenderJob>("renders/jobs/", loadJob, 200))

export const adminClients = cache(async () => {
  const all = await readAll<AdsClient>("clients/accounts/", loadClient, 500)
  all.items.sort((a, b) => a.client.business.localeCompare(b.client.business))
  return all
})
