import { AdminShell } from "@/components/admin/shell"
import { signedIn } from "@/lib/v4/admin-page"

/** Each page checks the sign-in itself before reading anything; this only leaves the frame off. */
export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  return (await signedIn()) ? <AdminShell>{children}</AdminShell> : children
}
