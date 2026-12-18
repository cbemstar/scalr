/** The link in an admin sign-in email: see lib/v4/admin-auth.ts. */
import { completeSignIn } from "@/lib/v4/admin-auth"

export const dynamic = "force-dynamic"

export function GET(request: Request) {
  return completeSignIn(request)
}
