/** The sign-in check every admin page makes before it reads anything. */
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { isAdminCookies } from "@/lib/v4/admin-auth"

export async function signedIn() {
  const jar = await cookies()
  return isAdminCookies((name) => jar.get(name)?.value || "")
}

/** Sends a browser that isn't signed in to the sign-in page, and back to `page` afterwards. */
export async function requireAdmin(page: string) {
  if (!(await signedIn())) redirect(`/admin/sign-in?to=${encodeURIComponent(page)}`)
}

/** One value of a search parameter that may be repeated or missing. */
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ""
