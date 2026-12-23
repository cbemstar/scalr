/**
 * Shared footer (STORCK): phone + email on the left, Navigation and Social columns, the giant
 * Scalr wordmark revealed on scroll, then © / NZBN / location. Links get STORCK's dot + 14px
 * shift on hover; the email greys and underlines.
 */
import Link from "next/link"

import { footer, socialLinks, v4Contact } from "@/content/v4/site"

import { FooterWordmark } from "./footer-wordmark"
import { StripeBadge } from "./stripe-badge"

function DotLink({ href, label, external }: { href: string; label: string; external?: boolean }) {
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="size-0 rounded-full bg-sk-ink transition-all duration-300 ease-[var(--sk-ease-spring)] group-hover:mr-3.5 group-hover:size-2 group-focus-visible:mr-3.5 group-focus-visible:size-2"
      />
      {label}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  )
  const cls = "group sk-h5 inline-flex min-h-11 items-center"
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  )
}

export function Footer() {
  return (
    <footer className="sk-container overflow-hidden pt-10 pb-6 min-[1200px]:pt-[100px]">
      <div className="grid gap-12 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-[1fr_362px_322px]">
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
          <p className="sk-body mt-2 text-sk-muted">{v4Contact.location}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="sk-body text-sk-muted">{footer.navTitle}</h2>
          <ul className="mt-3 flex flex-col">
            {footer.nav.map((l) => (
              <li key={l.href}>
                <DotLink href={l.href} label={l.label} />
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="sk-body text-sk-muted">{footer.socialTitle}</h2>
          <ul className="mt-3 flex flex-col">
            {socialLinks.map((l) => (
              <li key={l.href}>
                <DotLink href={l.href} label={l.label} external />
              </li>
            ))}
          </ul>
          <h2 className="sk-body mt-8 text-sk-muted">{footer.servicesTitle}</h2>
          <ul className="mt-3 flex flex-col">
            {footer.services.map((l) => (
              <li key={l.href}>
                <DotLink href={l.href} label={l.label} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <FooterWordmark />

      <div className="sk-body flex flex-col gap-2 border-t border-sk-line pt-6 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between">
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
        <p className="flex gap-4">
          <Link href="/privacy" className="underline decoration-1 underline-offset-4 hover:text-sk-muted">
            Privacy
          </Link>
          <Link href="/cookies#ads" className="underline decoration-1 underline-offset-4 hover:text-sk-muted">
            Ad cookies
          </Link>
        </p>
        <StripeBadge />
      </div>
    </footer>
  )
}
