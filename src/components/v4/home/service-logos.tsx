/**
 * Brand logos for one service card: each logo in its own colours on a white tile
 * (matching the white pills beside it), with the brand's name as alt text.
 */
import { serviceLogos, serviceLogosLabel } from "@/content/v4/service-logos"

export function ServiceLogos({ serviceId }: { serviceId: string }) {
  const logos = serviceLogos[serviceId]
  if (!logos?.length) return null

  return (
    <div className="flex basis-full flex-col gap-3 pb-2">
      <p className="sk-label text-sk-muted-dark">{serviceLogosLabel}</p>
      <ul aria-label={serviceLogosLabel} className="flex flex-wrap gap-2">
        {logos.map((logo) => {
          const wide = logo.width / logo.height > 2
          return (
            <li key={logo.name} className="flex h-14 items-center rounded-sk-pill bg-white px-5">
              {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimisation needed */}
              <img
                src={logo.src}
                alt={logo.name}
                width={logo.width}
                height={logo.height}
                loading="lazy"
                className={wide ? "h-6 w-auto" : "h-7 w-auto"}
              />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
