"use client";

/**
 * /v4/blog client shell: the topic filter (pills in the header column) and the card grid stay
 * in sync. Cards are rendered on the server (they read the markdown loader) and passed in as
 * nodes — a large and a small variant each — so the first visible article always gets the big
 * card. Filter changes animate with opacity/scale + layout transforms only.
 */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { blogPage } from "@/content/v4/blog";
import { cn } from "@/lib/utils";

import { FilterPills } from "../filter-pills";
import { Button } from "../button";
import { GiantTitle } from "../giant-title";
import { skSpring } from "../motion";
import { PageHeader } from "../page-header";
import { Reveal } from "../reveal";

export type BlogIndexItem = {
  slug: string;
  category: string;
  large: React.ReactNode;
  small: React.ReactNode;
};

const ALL = "all";

export function BlogIndex({
  items,
  categories,
}: {
  items: BlogIndexItem[];
  categories: string[];
}) {
  const [filter, setFilter] = useState(ALL);
  const visible =
    filter === ALL ? items : items.filter((i) => i.category === filter);
  const options = [
    { value: ALL, label: blogPage.allLabel, count: items.length },
    ...categories.map((c) => ({
      value: c,
      label: c,
      count: items.filter((i) => i.category === c).length,
    })),
  ];
  const status =
    filter === ALL
      ? ""
      : `Showing ${visible.length} ${visible.length === 1 ? "article" : "articles"} about ${filter}.`;

  return (
    <>
      <PageHeader
        label={blogPage.intro.label}
        title={blogPage.intro.title}
        aside={
          <Reveal fade delay={0.4} className="flex flex-col gap-1">
            <p className="sk-body">{blogPage.call.eyebrow}</p>
            <a
              href={blogPage.call.href}
              className="w-fit text-[25px] leading-[1.4] font-semibold tracking-[-0.01em] decoration-1 underline-offset-4 transition-colors hover:text-sk-muted hover:underline"
            >
              {blogPage.call.label}
            </a>
          </Reveal>
        }
      >
        {items.length > 0 && (
          <Reveal delay={0.3}>
            <FilterPills
              options={options}
              value={filter}
              onChange={setFilter}
              label={blogPage.filterLabel}
            />
          </Reveal>
        )}
      </PageHeader>

      <section
        aria-labelledby="articles-title"
        className="sk-container pb-[var(--sk-section-y)]"
      >
        <GiantTitle as="p" decorative estimate={4.3}>
          {blogPage.giant}
        </GiantTitle>
        <h2 id="articles-title" className="sr-only">
          {blogPage.gridTitle}
        </h2>
        <p aria-live="polite" className="sr-only">
          {status}
        </p>
        {items.length === 0 ? (
          <Reveal className="relative">
            <div className="flex flex-col gap-4 rounded-sk-large bg-sk-surface p-6 min-[810px]:p-10">
              <h3 className="sk-h3">{blogPage.empty.title}</h3>
              <p className="sk-body-l max-w-[640px] text-sk-muted">
                {blogPage.empty.body}
              </p>
              <Button
                href={blogPage.empty.cta.href}
                label={blogPage.empty.cta.label}
              />
            </div>
          </Reveal>
        ) : (
          <ul className="relative grid gap-4 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-[688fr_328fr_328fr] min-[1200px]:gap-8">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((item, i) => (
                <motion.li
                  key={item.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={skSpring.ui}
                  className={cn(
                    i === 0 && "min-[810px]:col-span-2 min-[1200px]:col-span-1",
                  )}
                >
                  <Reveal delay={0.1 + i * 0.1} className="h-full">
                    {i === 0 ? item.large : item.small}
                  </Reveal>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </>
  );
}
