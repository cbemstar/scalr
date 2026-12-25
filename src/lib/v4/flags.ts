/**
 * Interactive 3D, on or off. INTERACTIVE_3D_LIVE in next.config.ts sets the value read here for the
 * server and the browser alike. Set it to false to take the service off the live site.
 */
export const show3d = process.env.NEXT_PUBLIC_INTERACTIVE_3D === "1"

/** A preview deployment or a local run, where notes for the reviewer may show. */
export const isReview = process.env.NEXT_PUBLIC_REVIEW === "1"
