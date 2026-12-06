/** “Where AI saves time”: split heading + six white industry cards (r24), tasks as divided rows. */
import { aiUseCases } from "@/content/v3/ai-consulting"

import { SectionHeading } from "../section-heading"

export function UseCases() {
  return (
    <section aria-labelledby="lx-usecases-title" className="lx-container pt-[120px] min-[1200px]:pt-[200px]">
      <div className="flex flex-col gap-10 min-[1200px]:gap-20">
        <SectionHeading id="lx-usecases-title" header={aiUseCases.header} align="left" />
        <ul className="grid grid-cols-1 gap-3 min-[810px]:grid-cols-2 min-[1200px]:grid-cols-3">
          {aiUseCases.groups.map((group) => (
            <li key={group.id} className="flex flex-col gap-6 rounded-lx-card bg-lx-surface p-6 min-[1200px]:p-8">
              <h3 className="lx-title-l text-lx-text">{group.industry}</h3>
              <ul className="flex-1">
                {group.tasks.map((task) => (
                  <li key={task} className="lx-body border-t border-lx-line py-3 text-lx-secondary">
                    {task}
                  </li>
                ))}
              </ul>
              <p className="lx-small text-lx-muted">
                {aiUseCases.toolsLabel}: {group.tools}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
