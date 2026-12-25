/**
 * Shared footer: phone, email and social links on the left, a Services column and a Scalr column,
 * a modest Scalr wordmark revealed on scroll, then © / NZBN / location. Column links get STORCK's
 * dot and small shift on hover. Pages not listed here are reached from the menu, blog or sitemap.
 */
import Link from "next/link"

import { footer, socialLinks, v4Contact, type NavLink } from "@/content/v4/site"

import { FooterWordmark } from "./footer-wordmark"
import { StripeBadge } from "./stripe-badge"

function DotLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="group sk-body-l inline-flex min-h-11 items-center min-[810px]:min-h-9">
      <span
        aria-hidden="true"
        className="size-0 rounded-full bg-sk-ink transition-all duration-300 ease-[var(--sk-ease-spring)] group-hover:mr-3 group-hover:size-1.5 group-focus-visible:mr-3 group-focus-visible:size-1.5"
      />
      {label}
    </Link>
  )
}

function FooterColumn({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <nav aria-label={title} className="min-[810px]:min-w-[190px]">
      <h2 className="sk-body text-sk-muted">{title}</h2>
      <ul className="mt-2 flex flex-col">
        {links.map((l) => (
          <li key={l.href}>
            <DotLink href={l.href} label={l.label} />
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Footer() {
  return (
    // Bottom padding keeps the last line (Stripe logo) clear of the fixed "Ask about Scalr" button.
    <footer className="sk-container overflow-hidden pt-10 pb-24 min-[1200px]:pt-[100px]">
      <div className="grid gap-12 min-[810px]:grid-cols-[1fr_auto_auto] min-[810px]:gap-16 min-[1200px]:gap-28">
        <div className="flex flex-col gap-2">
          <a href={v4Contact.tel} className="text-[20px] leading-[1.4] font-medium text-sk-muted transition-colors hover:text-sk-ink">
            {v4Contact.phone}
          </a>
          <a
            href={v4Contact.mailto}
            className="w-fit text-[clamp(22px,1.2rem+0.6vw,28px)] leading-[1.3] font-semibold tracking-[-0.01em] decoration-1 underline-offset-4 transition-colors hover:text-sk-muted hover:underline"
          >
            {v4Contact.email}
          </a>
          <h2 className="sr-only">{footer.socialTitle}</h2>
          <ul className="mt-2 flex flex-wrap gap-x-5">
            {socialLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sk-body inline-flex min-h-11 items-center text-sk-muted decoration-1 underline-offset-4 transition-colors hover:text-sk-ink hover:underline"
                >
                  {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <FooterColumn title={footer.servicesTitle} links={footer.services} />
        <FooterColumn title={footer.navTitle} links={footer.nav} />
      </div>

      <FooterWordmark />

      <div className="sk-body flex flex-col gap-2 border-t border-sk-line pt-6 min-[810px]:flex-row min-[810px]:flex-wrap min-[810px]:items-center min-[810px]:justify-between min-[810px]:gap-x-8">
        <p>{footer.copyright}</p>
        <p>
          {footer.nzbnLabel}{" "}
          <a
            href={v4Contact.nzbnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-1 underline-offset-4 hover:text-sk-muted"
          >
            {v4Contact.nzbn}
            <span className="sr-only"> (NZ Business Number register, opens in a new tab)</span>
          </a>{" "}
          · {v4Contact.location}
        </p>
        <p className="flex gap-5">
          <Link href="/terms" className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:text-sk-muted min-[810px]:min-h-0">
            Terms
          </Link>
          <Link href="/privacy" className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:text-sk-muted min-[810px]:min-h-0">
            Privacy
          </Link>
          <Link href="/cookies#choice" className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:text-sk-muted min-[810px]:min-h-0">
            Cookies
          </Link>
        </p>
        <StripeBadge />
      </div>
    </footer>
  )
}
