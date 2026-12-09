/**
 * /start — "Start here": a short questionnaire that shows the visitor their likely first wins
 * and sends Karan a pre-call brief. Content: src/content/v4/start.ts.
 */
import type { Metadata } from "next";

import { PageHeader } from "@/components/v4/page-header";
import { Reveal } from "@/components/v4/reveal";
import { StartForm } from "@/components/v4/start/start-form";
import { v4Routes } from "@/content/v4/site";
import { startPage } from "@/content/v4/start";

export const metadata: Metadata = {
  title: startPage.meta.title,
  description: startPage.meta.description,
  alternates: { canonical: v4Routes.start },
};

export default function V4StartPage() {
  return (
    <>
      <PageHeader
        label={startPage.label}
        title={startPage.title}
        lead={startPage.lead}
        aside={
          <Reveal fade delay={0.4} className="flex flex-col gap-1">
            <p className="text-[25px] leading-[1.4] font-semibold tracking-[-0.01em]">
              {startPage.aside.eyebrow}
            </p>
            <p className="sk-body text-sk-muted">{startPage.aside.body}</p>
          </Reveal>
        }
      />
      <section
        aria-label={startPage.title}
        className="sk-container pb-[var(--sk-section-y)]"
      >
        <StartForm />
      </section>
    </>
  );
}
