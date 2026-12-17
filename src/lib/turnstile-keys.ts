/**
 * Which Cloudflare Turnstile keys a deployment uses.
 *
 * The real site key only allows scalr.co.nz, so on Vercel preview deployments (*.vercel.app) the
 * widget refuses to load and forms can't be sent. Previews therefore use Cloudflare's public
 * always-pass test keys, which work on any hostname. Production and local dev are unchanged.
 * https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
const TEST_SITE_KEY = "1x00000000000000000000AA"
const TEST_SECRET_KEY = "1x0000000000000000000000000000000AA"

/** Vercel sets VERCEL_ENV on the server and exposes NEXT_PUBLIC_VERCEL_ENV to the browser. */
const isPreview = (process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV) === "preview"

/** Site key for the widget, or "" when Turnstile is off. */
export const turnstileSiteKey = (): string => {
  const real = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""
  return real && isPreview ? TEST_SITE_KEY : real
}

/** Secret for server checks, or undefined when Turnstile is off. */
export const turnstileSecret = (): string | undefined => {
  const real = process.env.TURNSTILE_SECRET_KEY
  return real && isPreview && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? TEST_SECRET_KEY : real
}
