/**
 * Interactive 3D is being reviewed: it shows on preview deployments and stays off the live site.
 * To put it live, set INTERACTIVE_3D_LIVE to true in next.config.ts, which sets the value read here
 * for the server and the browser alike.
 */
export const show3d = process.env.NEXT_PUBLIC_INTERACTIVE_3D === "1"

/** A preview deployment or a local run, where notes for the reviewer may show. */
export const isReview = process.env.NEXT_PUBLIC_REVIEW === "1"
