"use client"

/**
 * Small drawings for “How it works”: the site map, the page being designed and the launch list.
 * They draw in once when they come into view. The step's text says the same thing in words, so they
 * are aria-hidden.
 */
import { motion } from "motion/react"

import { CheckCircle } from "../icons"
import { skSpring } from "../motion"

const once = { once: true, amount: 0.4 } as const
const rise = (i: number) => ({
  "data-sk-reveal": "",
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: once,
  transition: { ...skSpring.ui, delay: 0.2 + i * 0.12 },
})

/** Step 2: a site map. The first page is the home page, the rest hang off it. */
export function SiteMap({ pages }: { pages: readonly string[] }) {
  const [home, ...rest] = pages
  return (
    <div aria-hidden="true" className="w-fit">
      <motion.span {...rise(0)} className="sk-label block w-fit rounded-sk-pill bg-sk-ink px-4 py-3.5 text-white">
        {home}
      </motion.span>
      <ul className="ml-5">
        {rest.map((page, i) => (
          // Each row draws its own piece of the trunk, so the last one can stop at its branch.
          <li
            key={page}
            className="relative pt-4 pl-7 before:absolute before:top-0 before:left-0 before:h-full before:w-px before:bg-sk-stone after:absolute after:top-[calc(50%+8px)] after:left-0 after:h-px after:w-7 after:bg-sk-stone last:before:h-[calc(50%+8px)]"
          >
            <motion.span
              {...rise(i + 1)}
              className="sk-label block w-fit rounded-sk-pill bg-white px-4 py-3.5 text-sk-ink ring-1 ring-sk-line ring-inset"
            >
              {page}
            </motion.span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Step 3: a page layout, with the button that matters in ink. */
export function PageDraft() {
  return (
    <svg aria-hidden="true" viewBox="0 0 264 116" className="h-auto w-full" fill="none">
      <rect x="0.5" y="0.5" width="263" height="115" rx="10" fill="var(--sk-surface-2)" stroke="var(--sk-line)" />
      <motion.g {...rise(0)}>
        <rect x="14" y="13" width="30" height="7" rx="3.5" fill="var(--sk-ink)" />
        <rect x="178" y="14" width="20" height="5" rx="2.5" fill="var(--sk-stone)" />
        <rect x="204" y="14" width="20" height="5" rx="2.5" fill="var(--sk-stone)" />
        <rect x="230" y="14" width="20" height="5" rx="2.5" fill="var(--sk-stone)" />
      </motion.g>
      <motion.g {...rise(1)}>
        <rect x="14" y="36" width="112" height="9" rx="4.5" fill="var(--sk-ink)" />
        <rect x="14" y="50" width="82" height="9" rx="4.5" fill="var(--sk-ink)" />
        <rect x="14" y="67" width="104" height="5" rx="2.5" fill="var(--sk-stone)" />
      </motion.g>
      <motion.g {...rise(2)}>
        <rect x="150" y="36" width="100" height="66" rx="8" fill="var(--sk-line)" />
      </motion.g>
      <motion.g {...rise(3)}>
        <rect x="14" y="84" width="62" height="18" rx="5" fill="var(--sk-ink)" />
        <rect x="26" y="91" width="38" height="4" rx="2" fill="#fff" />
      </motion.g>
    </svg>
  )
}

/** Step 4: what's switched on at launch. */
export function LaunchList({ items }: { items: readonly string[] }) {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <motion.li key={item} {...rise(i)} className="sk-body flex items-center gap-2.5">
          <CheckCircle className="size-5 shrink-0" />
          {item}
        </motion.li>
      ))}
    </ul>
  )
}
