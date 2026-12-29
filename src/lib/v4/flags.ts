/**
 * Interactive 3D, on or off. INTERACTIVE_3D_LIVE in next.config.ts sets the value read here for the
 * server and the browser alike. Set it to false to take the service off the live site.
 */
export const show3d = process.env.NEXT_PUBLIC_INTERACTIVE_3D === "1"

/** The 3D home configurator page for builders, on or off: HOME_CONFIGURATOR_LIVE in next.config.ts. */
export const showConfigurator = process.env.NEXT_PUBLIC_HOME_CONFIGURATOR === "1"

/** The explorable home at /3d/explore, on or off: EXPLORE_HOME_LIVE in next.config.ts. */
export const showExplore = process.env.NEXT_PUBLIC_EXPLORE_HOME === "1"

/** Address of the packed page that draws the explorable home. Its pictures and shapes sit beside it. */
export const exploreHomeUrl = "/v4/explore-home/index.html"

/** Address of the packed script that draws the pull-apart home. It finds its own model and pictures. */
export const home3dUrl = "/v4/home-3d/embed.js"

/** A preview deployment or a local run, where notes for the reviewer may show. */
export const isReview = process.env.NEXT_PUBLIC_REVIEW === "1"
