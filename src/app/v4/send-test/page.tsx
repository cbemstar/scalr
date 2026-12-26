/** TEMPORARY: look at every state of the renders Send button on a preview. Removed before merging. */
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { SendTest } from "./send-test"

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound()
  return <SendTest />
}
