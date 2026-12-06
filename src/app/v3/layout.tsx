import type { Metadata } from "next"
import { Instrument_Sans } from "next/font/google"

import { BottomBlur } from "@/components/v3/bottom-blur"
import { Footer } from "@/components/v3/footer"
import { MenuOverlay, MenuProvider } from "@/components/v3/menu-overlay"
import { Nav } from "@/components/v3/nav"
import { cn } from "@/lib/utils"
import "./v3.css"

/** Luxina's only typeface. */
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Practical AI, Webflow & Google Ads for NZ small businesses",
  description:
    "Scalr is a founder-led studio in Christchurch. We automate the admin with AI and the tools you already use, then build the Webflow sites and Google Ads that bring in work.",
  // Preview of the redesign: keep it out of search until it replaces "/".
  robots: { index: false, follow: true },
  alternates: { canonical: "/" },
}

/**
 * Without JavaScript, collapsed accordion panels would stay shut — this reveals them.
 * (JS users never see it: <noscript> content is inert when scripting is on.)
 */
const NO_JS_CSS =
  ".luxina [data-lx-collapsible]{height:auto!important;opacity:1!important;overflow:visible!important}"

export default function V3Layout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "luxina relative flex min-h-dvh flex-col overflow-x-clip font-lx-sans",
        instrumentSans.variable
      )}
    >
      <noscript dangerouslySetInnerHTML={{ __html: `<style>${NO_JS_CSS}</style>` }} />
      <a
        href="#main"
        className="lx-button-text sr-only z-[60] rounded-lx-pill bg-lx-button px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <MenuProvider>
        <Nav />
        <MenuOverlay />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </MenuProvider>
      <BottomBlur />
    </div>
  )
}
