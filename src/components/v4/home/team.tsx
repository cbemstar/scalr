/**
 * 9. Team (STORCK “Built by a focused team”): 1408×720 image card (r24, padding 40) with a dark
 * overlay and grain; top row wordmark + avatar + button; big 80px heading; three glass stat
 * cards — here the founder, with facts from the live site only.
 */
import Image from "next/image"

import { team } from "@/content/v4/home"

import { Button } from "../button"
import { Wordmark } from "../logo"
import { ParallaxImage } from "../parallax-image"
import { Reveal } from "../reveal"

export function Team() {
  return (
    <section aria-labelledby="team-title" className="sk-container sk-section">
      <ParallaxImage
        src={team.image.src}
        alt=""
        sizes="(min-width: 1440px) 1408px, 100vw"
        frameClassName="sk-on-dark isolate rounded-sk-large bg-sk-ink text-white"
        className="saturate-[0.6]"
        from={{ scale: 1.1, y: "-4%", opacity: 1 }}
      >
        <div aria-hidden="true" className="absolute inset-0 bg-sk-ink/65" />
        <div aria-hidden="true" className="sk-noise absolute inset-0 opacity-40" />
        <div className="relative flex min-h-[720px] flex-col gap-16 p-5 min-[810px]:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Wordmark className="text-[40px]" />
            <div className="flex items-center gap-4">
              <Image
                src={team.avatar.src}
                alt={team.avatar.alt}
                width={52}
                height={52}
                sizes="52px"
                className="size-[52px] rotate-3 rounded-sk-pill border-2 border-white object-cover"
              />
              <Button href={team.button.href} label={team.button.label} variant="light" />
            </div>
          </div>
          <div className="mt-auto flex flex-col gap-4">
            <Reveal>
              <h2 id="team-title" className="sk-team max-w-[1000px]">
                {team.title}
              </h2>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="sk-body-l max-w-[640px] text-white/90">{team.body}</p>
            </Reveal>
          </div>
          <ul className="grid gap-3 min-[810px]:grid-cols-3 min-[810px]:gap-6">
            {team.stats.map((s, i) => (
              <Reveal as="li" key={s.title} delay={0.2 + i * 0.1} className="flex gap-1.5">
                <span className="flex w-[100px] shrink-0 items-center justify-center rounded-sk-panel border border-white/10 bg-sk-glass text-[40px] leading-none font-semibold tracking-[-0.03em] backdrop-blur-md min-[1200px]:w-[112px] min-[1200px]:text-[48px]">
                  {s.value}
                </span>
                <span className="flex flex-1 flex-col justify-center rounded-sk-panel border border-white/10 bg-sk-glass px-5 py-5 backdrop-blur-md">
                  <span className="sk-h5">{s.title}</span>
                  <span className="sk-body text-white/85">{s.body}</span>
                </span>
              </Reveal>
            ))}
          </ul>
        </div>
      </ParallaxImage>
    </section>
  )
}
