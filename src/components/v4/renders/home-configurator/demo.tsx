"use client"

/**
 * The pull-apart home and, under it, the list of choices a builder would receive.
 *
 * The 3D home comes from a separate, private project: its script (home3dUrl) exports `mount`, which
 * draws into the element it's given and reports every change. It loads when the visitor gets near
 * it. Until then, and wherever it can't load, a picture of the home holds the space.
 */
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { homeConfigurator as c } from "@/content/v4/home-configurator"
import { home3dUrl } from "@/lib/v4/flags"

import { SectionIntro } from "../../section-intro"

type Line = { name: string; value: string; upgrade: boolean }
type Home3d = { mount: (host: HTMLElement, options: { onChange: (lines: Line[]) => void }) => { destroy: () => void } }

export function ConfiguratorDemo() {
  const host = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"waiting" | "loading" | "ready" | "failed">("waiting")
  const [lines, setLines] = useState<readonly Line[]>(c.list.sample)

  useEffect(() => {
    const el = host.current
    if (!el || !home3dUrl) return
    let gone = false
    let home: { destroy: () => void } | null = null
    const open = async () => {
      setState("loading")
      try {
        const { mount } = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ home3dUrl)) as Home3d
        if (gone) return
        home = mount(el, { onChange: setLines })
        setState("ready")
      } catch (err) {
        console.error("The 3D home didn't load", err)
        if (!gone) setState("failed")
      }
    }
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        near.disconnect()
        void open()
      },
      { rootMargin: "300px" }
    )
    near.observe(el)
    return () => {
      gone = true
      near.disconnect()
      home?.destroy()
    }
  }, [])

  const note = !home3dUrl ? c.tool.waiting : state === "failed" ? c.tool.failed : null
  const upgrades = lines.filter((l) => l.upgrade).length

  return (
    <>
      <section id="home-3d" aria-label={c.tool.title} className="sk-container scroll-mt-24">
        {/* The site's fixed bar is 90px tall, so the pinned home sits below it. */}
        <div ref={host} className="[--pull-apart-top:90px]" />
        {state !== "ready" ? (
          <div className="relative h-[48svh] max-h-[520px] min-h-[290px] overflow-hidden rounded-sk-image bg-sk-surface min-[1000px]:h-[min(calc(100svh-122px),780px)] min-[1000px]:max-h-none min-[1000px]:rounded-sk-hero">
            <Image
              src="/v4/render-examples/interactive/posters/pull-apart-street.webp"
              alt={c.tool.pictureAlt}
              fill
              priority
              sizes="(min-width: 1440px) 1408px, 100vw"
              className="object-cover"
            />
            {note ? (
              <p role="status" className="sk-body absolute inset-x-4 bottom-4 mx-auto w-fit max-w-[52ch] rounded-sk-button bg-white px-4 py-3">
                {note}
              </p>
            ) : null}
          </div>
        ) : null}
        <p className="sk-small mt-4 px-2 text-sk-muted">{c.tool.note}</p>
      </section>

      <section aria-labelledby="choices-title" className="sk-container sk-section">
        <SectionIntro label={c.list.label} title={c.list.title} lead={c.list.lead} titleId="choices-title">
          {state === "ready" ? <p className="sk-body-l text-sk-muted">{c.list.live}</p> : null}
          <div className="sk-on-dark mt-4 rounded-sk-large bg-sk-ink p-6 text-sk-paper min-[810px]:p-10">
            <h3 className="sk-h4">{c.list.cardTitle}</h3>
            <p className="sk-body mt-2 text-sk-muted-dark">{c.list.cardLead(upgrades)}</p>
            <dl className="mt-6 grid gap-x-10 min-[810px]:grid-cols-2">
              {lines.map((l) => (
                <div key={l.name} className="flex justify-between gap-4 border-t border-white/12 py-2.5">
                  <dt className="sk-body text-sk-muted-dark">{l.name}</dt>
                  <dd className="sk-body text-right">
                    {l.value}
                    {l.upgrade ? <span className="sk-small ml-2 inline-block rounded-[6px] bg-sk-note px-2 whitespace-nowrap text-sk-ink">{c.list.upgrade}</span> : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </SectionIntro>
      </section>
    </>
  )
}
