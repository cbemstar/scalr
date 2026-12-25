/** /admin/sign-in — one button that emails Karan a link. Says nothing about what's inside. */
import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { Wordmark } from "@/components/v4/logo"
import { adminInbox, LINK_MINUTES, maskedInbox, safeReturn, SESSION_DAYS, type SignInState } from "@/lib/v4/admin-auth"
import { one, signedIn } from "@/lib/v4/admin-page"

export const metadata: Metadata = { title: { absolute: "Sign in | Scalr" } }

const SAYS: Record<SignInState, string> = {
  sent: "Sign-in link sent. Check your inbox.",
  waiting: "A link is already on its way. Check your inbox.",
  failed: "The email didn't send. Try again in a minute.",
  off: "Sign-in isn't set up on this deployment.",
  expired: "That link has expired or isn't valid. Send a new one.",
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function SignInPage({ searchParams }: Props) {
  const params = await searchParams
  const to = safeReturn(one(params.to))
  const state = one(params.state)
  if (await signedIn()) redirect(to)
  const says = Object.hasOwn(SAYS, state) ? SAYS[state as SignInState] : ""
  const inbox = adminInbox() ? maskedInbox() : ""
  return (
    <main className="ad-gate">
      <form method="post" action="/api/renders/admin" className="sk-on-dark">
        <input type="hidden" name="action" value="send-link" />
        <input type="hidden" name="to" value={to} />
        <h1 className="flex flex-col">
          <Wordmark />
          <span className="sr-only">Scalr admin </span>
          <span className="sk-h5">Sign in</span>
        </h1>
        {says ? (
          <p role="status" className="ad-note-text text-sk-ink">
            {says}
          </p>
        ) : null}
        {inbox ? (
          <>
            <p>I&apos;ll email a sign-in link to {inbox}.</p>
            <p className="ad-small text-sk-muted-dark">
              It works for {LINK_MINUTES} minutes and keeps this browser signed in for {SESSION_DAYS} days.
            </p>
            <button type="submit" className="ad-btn ad-btn--line mt-2">
              Email me a sign-in link
            </button>
          </>
        ) : says ? null : (
          <p>{SAYS.off}</p>
        )}
      </form>
    </main>
  )
}
