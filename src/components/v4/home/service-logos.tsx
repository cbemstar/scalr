/**
 * Brand logos for one service card, on white tiles that match the pills beside them.
 * A wordmark stands alone (its alt text is the name); a symbol gets the tool's name
 * printed beside it, so every tile reads without knowing the mark.
 */
import { serviceLogos, serviceLogosLabel } from "@/content/v4/service-logos"

export function ServiceLogos({ serviceId }: { serviceId: string }) {
  const logos = serviceLogos[serviceId]
  if (!logos?.length) return null

  return (
    <div className="flex basis-full flex-col gap-3 pb-2">
      <p className="sk-label text-sk-muted-dark">{serviceLogosLabel}</p>
      <ul aria-label={serviceLogosLabel} className="flex flex-wrap gap-2">
        {logos.map((logo) => (
          <li key={logo.name} className="flex h-12 items-center gap-2.5 rounded-sk-pill bg-white px-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimisation needed */}
            <img
              src={logo.src}
              alt={logo.wordmark ? logo.name : ""}
              width={logo.width}
              height={logo.height}
              loading="lazy"
              className={logo.wordmark ? "h-5 w-auto" : "h-6 w-6 object-contain"}
            />
            {logo.wordmark ? null : (
              <span className="text-[15px] leading-none font-semibold tracking-[-0.01em] text-sk-ink">{logo.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
