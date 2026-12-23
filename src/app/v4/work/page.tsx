/**
 * /v4/work — STORCK Work page: header + industry filter + all live projects.
 * Shared contact block and footer come from the v4 layout (noindex inherited).
 */
import type { Metadata } from "next"

import { WorkIndex } from "@/components/v4/work/work-index"
import { v4Routes } from "@/content/v4/site"
import { workPage } from "@/content/v4/work"
import { pageMeta } from "@/lib/v4/page-meta"

export const metadata: Metadata = pageMeta({ ...workPage.meta, path: v4Routes.work })

export default function V4WorkPage() {
  return <WorkIndex />
}
