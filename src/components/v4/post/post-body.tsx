/**
 * Post 2. Body (STORCK blog post: a 986px column — 22px lead, H3-sized section headings, 16px
 * paragraphs). Renders the markdown HTML with v4 prose styles (headings, lists, tables, links,
 * quotes), then the article FAQ as the shared accordion (mirrors the FAQPage JSON-LD).
 */
import type { MarkdownArticle } from "@/lib/v3/articles"
import { postPage } from "@/content/v4/blog"

import { Accordion } from "../accordion"
import { Reveal } from "../reveal"

export function PostBody({ article }: { article: MarkdownArticle }) {
  return (
    <div className="sk-container sk-section">
      <div className="mx-auto max-w-[986px]">
        <Reveal>
          <p className="sk-lead">{article.description}</p>
        </Reveal>
        <div className="sk-prose mt-10 min-[1200px]:mt-14" dangerouslySetInnerHTML={{ __html: article.html }} />
        {article.faq.length ? (
          <section aria-labelledby="post-faq-title" className="mt-16 min-[1200px]:mt-[100px]">
            <h2 id="post-faq-title" className="sk-h3 mb-6 min-[1200px]:mb-8">
              {postPage.faqTitle}
            </h2>
            <Accordion items={article.faq.map((f, i) => ({ id: `q${i + 1}`, question: f.q, answer: f.a }))} />
          </section>
        ) : null}
      </div>
    </div>
  )
}
