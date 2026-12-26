/**
 * Interactive 3D, on or off. INTERACTIVE_3D_LIVE in next.config.ts sets the value read here for the
 * server and the browser alike. Set it to false to take the service off the live site.
 */
export const show3d = process.env.NEXT_PUBLIC_INTERACTIVE_3D === "1"

/** The 3D home configurator page for builders, on or off: HOME_CONFIGURATOR_LIVE in next.config.ts. */
export const showConfigurator = process.env.NEXT_PUBLIC_HOME_CONFIGURATOR === "1"

/** Address of the packed script that draws the pull-apart home. It finds its own model and pictures. */
export const home3dUrl = "/v4/home-3d/embed.js"

/** A preview deployment or a local run, where notes for the reviewer may show. */
export const isReview = process.env.NEXT_PUBLIC_REVIEW === "1"
