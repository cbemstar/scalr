/**
 * Google Analytics, Google Tag Manager and PostHog. Nothing here loads until the visitor says yes
 * on the cookie notice (cookie-choice.ts), so a no means no request to any of them.
 */
import { cookieChoice } from "./cookie-choice"

const GTM_ID = "GTM-KP2CJWGH"
const GA_ID = "G-CJHK94P41H"

const isLive = () => /^(www\.)?scalr\.co\.nz$/.test(window.location.hostname)

function addScript(src: string) {
  const script = document.createElement("script")
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

const setGaDisabled = (off: boolean) => {
  ;(window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = off
}

let googleStarted = false
let posthogStarted = false

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve()
    else window.addEventListener("load", () => resolve(), { once: true })
  })

export async function startAnalytics() {
  setGaDisabled(false)
  if (!googleStarted) {
    googleStarted = true
    // Google counts the live site only, so previews don't inflate the numbers.
    if (isLive()) {
      const layer = (window.dataLayer ??= [])
      // Google's tag reads `arguments` objects from the queue, not arrays.
      window.gtag ??= function () {
        // eslint-disable-next-line prefer-rest-params
        layer.push(arguments)
      }
      window.gtag("js", new Date())
      window.gtag("config", GA_ID)
      addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`)
      layer.push({ "gtm.start": Date.now(), event: "gtm.js" })
      addScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`)
    }
  }
  // posthog-init waits for the page to load before it starts. Wait here too, so a no given in the
  // meantime means it never starts.
  await pageLoaded()
  if (cookieChoice() !== "granted") return
  try {
    // Importing the module starts PostHog.
    await import("@/lib/posthog-init")
    const { default: posthog } = await import("posthog-js")
    posthogStarted = true
    if (posthog.has_opted_out_capturing()) {
      posthog.set_config({ disable_persistence: false })
      posthog.opt_in_capturing({ captureEventName: false })
    }
    if (cookieChoice() === "denied") await stopAnalytics() // They changed their mind while it loaded.
  } catch {
    // Blocked or offline: the page works without it.
  }
}

/** The visitor said no, now or earlier: stop what is running and remove what it stored. */
export async function stopAnalytics() {
  setGaDisabled(true)
  if (posthogStarted) {
    try {
      const { default: posthog } = await import("posthog-js")
      posthog.opt_out_capturing()
      posthog.set_config({ disable_persistence: true })
    } catch {
      // Never loaded.
    }
  }
  clearStored()
}

const OURS = /^(_ga|_gid|_gat|_gcl_|ph_|__ph_)/
/** PostHog's own note that this browser opted out. It has to stay while PostHog is on the page. */
const OPT_OUT = /^__ph_opt_in_out/

function clearStored() {
  const parts = window.location.hostname.split(".")
  for (const pair of document.cookie.split("; ")) {
    const name = pair.split("=")[0]
    if (!OURS.test(name)) continue
    // Each sets its cookie on the widest domain it can, so clear every level.
    document.cookie = `${name}=; Max-Age=0; path=/`
    for (let i = 0; i < parts.length - 1; i++) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${parts.slice(i).join(".")}`
  }
  try {
    for (const store of [localStorage, sessionStorage]) {
      for (const key of Object.keys(store)) if (OURS.test(key) && !(posthogStarted && OPT_OUT.test(key))) store.removeItem(key)
    }
  } catch {
    // Storage blocked: nothing was kept there.
  }
}
