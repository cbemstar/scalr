/**
 * /v4/work — STORCK Work page: header + industry filter + all five live projects.
 * Shared contact block and footer come from the v4 layout (noindex inherited).
 */
import type { Metadata } from "next"

import { WorkIndex } from "@/components/v4/work/work-index"
import { v4Routes } from "@/content/v4/site"
import { workPage } from "@/content/v4/work"

export const metadata: Metadata = {
  title: workPage.meta.title,
  description: workPage.meta.description,
  alternates: { canonical: v4Routes.work },
}

export default function V4WorkPage() {
  return <WorkIndex />
}
