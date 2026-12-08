/**
 * /v4/monthly-support — 10. Fit: “a good fit if you…” (white card, ink checks) beside “not a fit if
 * you…” (ink card, crosses). Two columns from 810px.
 */
import { engineFit as f } from "@/content/v4/engine"
import { cn } from "@/lib/utils"

import { CheckCircle, Close } from "../icons"
import { Reveal } from "../reveal"

export function EngineFit() {
  const cols = [
    { key: "for", data: f.for, dark: false },
    { key: "not", data: f.notFor, dark: true },
  ] as const

  return (
    <section aria-labelledby="fit-title" className="sk-container sk-section">
      <Reveal>
        <h2 id="fit-title" className="sk-h2 sk-indent max-w-[900px]">
          {f.label}
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:mt-16 min-[1200px]:gap-8">
        {cols.map((c, i) => (
          <Reveal key={c.key} delay={0.1 + i * 0.15}>
            <article
              aria-labelledby={`fit-${c.key}`}
              className={cn(
                "flex h-full flex-col gap-8 rounded-sk-large p-6 min-[810px]:p-10",
                c.dark ? "sk-on-dark bg-sk-ink text-sk-paper" : "bg-sk-surface"
              )}
            >
              <h3 id={`fit-${c.key}`} className="sk-h3">
                {c.data.title}
              </h3>
              <ul className="flex flex-col">
                {c.data.items.map((item, j) => (
                  <li
                    key={item}
                    className={cn(
                      "sk-body-l flex items-start gap-4 py-4",
                      j > 0 && (c.dark ? "border-t border-sk-line-dark" : "border-t border-sk-line")
                    )}
                  >
                    {c.dark ? (
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sk-dark-2">
                        <Close className="size-3" strokeWidth={2.4} />
                      </span>
                    ) : (
                      <CheckCircle className="mt-0.5 size-6 shrink-0" />
                    )}
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
