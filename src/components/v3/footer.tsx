/**
 * Footer (all v3 pages): closing CTA, brand + newsletter, link columns, credit row.
 * Desktop padding 200/40/80, inner max 1120; tablet/phone 100/20/60, stacked.
 */
import { footer, footerCta, v3Brand } from "@/content/v3/site"

import { Button, RollLink } from "./button"
import { Logo } from "./logo"
import { NewsletterForm } from "./newsletter-form"

export function Footer() {
  return (
    <footer className="bg-lx-bg px-5 pt-[100px] pb-[60px] min-[1200px]:px-10 min-[1200px]:pt-[200px] min-[1200px]:pb-20">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-[60px]">
        <div className="flex flex-col gap-20 min-[1200px]:gap-[120px]">
          {/* Closing CTA */}
          <section aria-labelledby="lx-footer-cta" className="mx-auto flex max-w-[1120px] flex-col items-center gap-8 text-center">
            <div className="flex flex-col items-center gap-4">
              <h2 id="lx-footer-cta" className="lx-cta text-lx-text">
                {footerCta.heading}
              </h2>
              <p className="lx-lead max-w-[600px] text-lx-muted">{footerCta.lead}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button label={footerCta.primary.label} href={footerCta.primary.href} variant="primary" />
              <Button label={footerCta.secondary.label} href={footerCta.secondary.href} variant="secondary" />
            </div>
          </section>

          {/* Brand, newsletter, links */}
          <div className="grid gap-10 [grid-template-areas:'brand'_'links'_'news'] min-[1200px]:grid-cols-[400px_1fr] min-[1200px]:[grid-template-areas:'brand_links'_'news_links']">
            <div className="flex flex-col gap-2 [grid-area:brand]">
              <Logo className="w-fit" />
              <p className="lx-small text-lx-muted">{v3Brand.tagline}</p>
            </div>
            <div className="[grid-area:news]">
              <NewsletterForm />
            </div>
            <div className="grid grid-cols-2 gap-5 [grid-area:links] min-[1200px]:flex min-[1200px]:justify-end min-[1200px]:gap-[100px]">
              {footer.columns.map((col) => (
                <nav key={col.title} aria-label={col.title} className="flex flex-col gap-1">
                  <p className="lx-body pb-1 text-lx-muted">{col.title}</p>
                  <ul className="lx-body flex flex-col text-lx-text">
                    {col.links.map((link) => (
                      <li key={link.href}>
                        <RollLink label={link.label} href={link.href} external={link.external} />
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
        </div>

        {/* Credit row */}
        <div className="lx-small flex flex-col-reverse gap-4 border-t border-lx-line pt-4 text-lx-muted min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:justify-between min-[1200px]:pt-5">
          <p>{footer.copyright}</p>
          <ul className="flex flex-wrap gap-x-10 gap-y-2">
            {footer.credits.map((c) => (
              <li key={c.prefix}>
                {c.prefix}{" "}
                {"href" in c && c.href ? (
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className="text-lx-text underline-offset-4 hover:underline">
                    {c.value}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="text-lx-text">{c.value}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
