"use client"

/** The contact block's lead. A page listed in `leadByPath` (site.ts) gets its own wording. */
import { contactBlock } from "@/content/v4/site"

import { useSitePath } from "./use-site-path"

export function ContactLead() {
  return <>{contactBlock.leadByPath[useSitePath()] ?? contactBlock.lead}</>
}
