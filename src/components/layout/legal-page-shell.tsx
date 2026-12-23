/**
 * For policy pages outside src/app/v4 (privacy and cookies): the site's own layout around the
 * same policy page as the rest. A page in src/app/v4 uses LegalPage directly.
 */
import type { ReactNode } from "react"

import SiteLayout from "@/app/v4/layout"
import { LegalPage } from "@/components/v4/legal-page"

export function LegalPageShell({ title, lead = "", children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <SiteLayout>
      <LegalPage title={title} lead={lead}>
        {children}
      </LegalPage>
    </SiteLayout>
  )
}
