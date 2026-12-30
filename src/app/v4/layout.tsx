import type { Metadata } from "next"

import { CookieNotice } from "@/components/cookies/cookie-notice"
import { ChatWidget } from "@/components/v4/chat/chat-widget"
import { ContactClicks } from "@/components/v4/contact-clicks"
import { ContactBlock } from "@/components/v4/contact-block"
import { Footer } from "@/components/v4/footer"
import { Header } from "@/components/v4/header"
import { MenuProvider } from "@/components/v4/menu"
import { MotionProvider } from "@/components/v4/motion-provider"
import { PRELOADER_SCRIPT, Preloader } from "@/components/v4/preloader"
import { HideOn } from "@/components/v4/route-gate"
import { v4Routes } from "@/content/v4/site"
import { cn } from "@/lib/utils"
import { pageMeta } from "@/lib/v4/page-meta"
import { storckFonts } from "./fonts"
import "./v4.css"

/** The home page's own details; every other page sets its own (see lib/v4/page-meta.ts). */
export const metadata: Metadata = {
  ...pageMeta({
    title: "Websites, Google Ads & local SEO in Christchurch | Scalr",
    description:
      "Websites, Google Ads and local SEO that bring in enquiries for NZ small businesses, with AI to handle the follow-up. Founder-led studio in Christchurch.",
    path: "/",
  }),
  robots: { index: true, follow: true },
}

/**
 * Without JavaScript: reveal/parallax start states and collapsed accordion panels would stay
 * hidden — this forces them visible. (<noscript> is inert when scripting is on.)
 */
const NO_JS_CSS =
  ".storck [data-sk-reveal],.storck [data-sk-parallax]{opacity:1!important;transform:none!important}.storck [data-sk-collapsible]{height:auto!important;opacity:1!important;visibility:visible!important}.storck [data-sk-draw]{stroke-dasharray:none!important}"

export default function V4Layout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "storck relative flex min-h-dvh flex-col overflow-x-clip font-sk-sans",
        storckFonts
      )}
    >
      {/* Pre-paint: decide whether the preloader plays (first visit this session, motion OK). */}
      <script dangerouslySetInnerHTML={{ __html: PRELOADER_SCRIPT }} />
      <noscript dangerouslySetInnerHTML={{ __html: `<style>${NO_JS_CSS}</style>` }} />
      <a
        href="#main"
        className="sk-label sr-only z-[80] rounded-sk-button bg-sk-ink px-4 py-4 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <MotionProvider>
        <MenuProvider>
          <Preloader />
          <Header />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          {/* These pages have their own form, so it isn’t repeated above the footer. */}
          <HideOn paths={[v4Routes.contact, v4Routes.start, v4Routes.homeConfigurator]}>
            <ContactBlock />
          </HideOn>
          <Footer />
          <CookieNotice />
          <ChatWidget />
          <ContactClicks />
        </MenuProvider>
      </MotionProvider>
    </div>
  )
}
