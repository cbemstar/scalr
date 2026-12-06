/**
 * Services: full-bleed dark panel (r40 / r20), centred header, accordion of four services.
 * First item open by default; items toggle independently.
 */
import Image from "next/image"
import Link from "next/link"

import { servicesSection } from "@/content/v3/home"
import { services } from "@/content/v3/services"

import { AccordionItem } from "../accordion"
import { ArrowUpRightIcon } from "../icons"
import { SectionHeading } from "../section-heading"

export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="lx-services-title"
      className="lx-on-dark scroll-mt-[58px] rounded-lx-banner bg-lx-ink px-5 py-[60px] min-[1200px]:scroll-mt-[76px] min-[1200px]:px-10 min-[1200px]:py-[150px]"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col items-center gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-services-title" header={servicesSection} tone="dark" />
        <ul className="flex w-full flex-col gap-4 min-[1200px]:gap-6">
          {services.map((service, i) => (
            <li key={service.id} className="flex flex-col gap-4 min-[1200px]:gap-6">
              {i > 0 ? <hr aria-hidden="true" className="border-0 border-t border-lx-line-dark" /> : null}
              <AccordionItem
                variant="services"
                title={service.title}
                number={String(i + 1).padStart(2, "0")}
                defaultOpen={i === 0}
              >
                <div className="flex flex-col gap-7 pt-4 min-[1200px]:flex-row min-[1200px]:justify-between min-[1200px]:gap-10 min-[1200px]:pt-6 min-[1200px]:pl-[160px]">
                  <div className="flex max-w-[600px] flex-col gap-4">
                    <p className="lx-body text-lx-on-dark">{service.summary}</p>
                    <ul aria-label="Includes" className="flex flex-wrap gap-2 min-[1200px]:gap-3">
                      {service.tags.map((tag) => (
                        <li
                          key={tag}
                          className="lx-small rounded-lx-pill px-3 py-1.5 text-white shadow-[inset_0_0_0_1px_var(--lx-text-muted)]"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                    {service.link ? (
                      <Link
                        href={service.link.href}
                        className="lx-body inline-flex min-h-11 w-fit items-center gap-1.5 font-medium text-white underline decoration-lx-text-muted underline-offset-4 transition-colors hover:decoration-white"
                      >
                        {service.link.label}
                        <ArrowUpRightIcon size={18} />
                      </Link>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 gap-1" data-placeholder={service.placeholder || undefined}>
                    {service.thumbnails.map((thumb) => (
                      <div key={thumb.src} className="relative h-[67px] w-[100px] overflow-hidden rounded-lx-thumb">
                        <Image src={thumb.src} alt={thumb.alt} fill sizes="100px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              </AccordionItem>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
