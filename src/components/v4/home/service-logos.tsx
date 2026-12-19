/**
 * Brand logos for one service, as small quiet chips under what's included, so the service copy
 * leads. A wordmark stands alone (its alt text is the name); a symbol gets the tool's name beside it.
 */
import { serviceLogos, serviceLogosLabel } from "@/content/v4/service-logos"

export function ServiceLogos({ serviceId }: { serviceId: string }) {
  const logos = serviceLogos[serviceId]
  if (!logos?.length) return null

  return (
    <div className="flex flex-col gap-2.5 border-t border-sk-line-dark pt-4">
      <p className="sk-label text-sk-muted-dark">{serviceLogosLabel}</p>
      <ul aria-label={serviceLogosLabel} className="flex flex-wrap gap-1.5">
        {logos.map((logo) => (
          <li key={logo.name} className="flex h-8 items-center gap-1.5 rounded-[6px] bg-white/90 px-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimisation needed */}
            <img
              src={logo.src}
              alt={logo.wordmark ? logo.name : ""}
              width={logo.width}
              height={logo.height}
              loading="lazy"
              className={logo.wordmark ? "h-3.5 w-auto" : "h-4 w-4 object-contain"}
            />
            {logo.wordmark ? null : (
              <span className="text-[12px] leading-none font-medium text-sk-ink">{logo.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
