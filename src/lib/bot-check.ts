/**
 * Invisible bot check for the site's forms (Vercel BotID, Basic level, free on all plans).
 * No puzzle for visitors: the browser answers a hidden challenge and the server confirms it.
 * Runs alongside the honeypot fields and, where its keys are set, Cloudflare Turnstile.
 */
import { NextResponse } from "next/server"
import { checkBotId } from "botid/server"

/** Returns a 403 response for a bot, or null to carry on. Fails open if BotID itself errors. */
export async function blockBots(): Promise<NextResponse | null> {
  try {
    const verdict = await checkBotId()
    if (verdict.isBot) {
      return NextResponse.json(
        { error: "We couldn't confirm this came from a person. Please refresh the page and try again." },
        { status: 403 },
      )
    }
  } catch (err) {
    console.error("BotID check failed, letting the request through", err)
  }
  return null
}
