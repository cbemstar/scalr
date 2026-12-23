/**
 * Any address the site doesn't have. Next sends this with every page, so it stays light: no menu,
 * contact form or footer. Missing articles, projects and orders use src/app/v4/not-found.tsx.
 */
import type { Metadata } from "next"

import { storckFonts } from "@/app/v4/fonts"
import { Logo } from "@/components/v4/logo"
import { NotFoundContent } from "@/components/v4/not-found-content"
import { cn } from "@/lib/utils"
import "./v4/v4.css"

export const metadata: Metadata = {
  title: "Page not found",
  description: "This address isn’t a page on the Scalr site.",
}

export default function NotFound() {
  return (
    <div className={cn("storck relative min-h-dvh overflow-x-clip font-sk-sans", storckFonts)}>
      <header className="sk-container absolute inset-x-0 top-8 min-[1200px]:top-10">
        <Logo />
      </header>
      <main>
        <NotFoundContent />
      </main>
    </div>
  )
}
