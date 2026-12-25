/**
 * Karan's admin. It sits outside src/app/v4 on purpose: none of the public site's header, intro
 * animation, chat, reveal effects or smooth scrolling load here (see lenis-provider.tsx), so pages
 * open at once. Never indexed.
 */
import type { Metadata } from "next"

import { storckFonts } from "@/app/v4/fonts"
import { ADMIN_ROOT_ID } from "@/components/admin/root-id"
import { cn } from "@/lib/utils"
import "../v4/v4.css"
import "./admin.css"

export const metadata: Metadata = {
  title: { default: "Admin | Scalr", template: "%s | Scalr admin" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  alternates: { canonical: null },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id={ADMIN_ROOT_ID} className={cn("storck ad font-sk-sans", storckFonts)}>
      {children}
    </div>
  )
}
