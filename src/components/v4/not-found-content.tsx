/** What a visitor sees at an address that doesn't exist. */
import Link from "next/link"

import { footer, v4Contact, v4Routes } from "@/content/v4/site"

import { Button } from "./button"

const links = [...footer.services, ...footer.nav]

export function NotFoundContent() {
  return (
    <div className="sk-container pt-[124px] pb-24 min-[810px]:pt-[150px]">
      <h1 className="sk-h1 max-w-[845px]">This page doesn’t exist</h1>
      <p className="sk-lead mt-6 max-w-[620px] text-sk-muted">
        It may have moved, or the address may have a typo. Try one of these pages, or email{" "}
        <a href={v4Contact.mailto} className="text-sk-ink underline underline-offset-4">
          {v4Contact.email}
        </a>{" "}
        and I’ll point you to it.
      </p>
      <Button href={v4Routes.home} label="Go to the home page" className="mt-8" />
      <nav aria-label="Pages on this site" className="mt-14 border-t border-sk-line pt-6">
        <ul className="flex flex-wrap gap-x-8 gap-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="sk-body-l inline-flex min-h-11 items-center decoration-1 underline-offset-4 hover:underline"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
