"use client"

/** Shows an email exactly as the client would get it, without leaving the page. Sends nothing. */
import { Dialog } from "@base-ui/react/dialog"
import { Eye, X } from "lucide-react"

import { adminRoot } from "./overlay"

export function EmailPreview({ href, children }: { href: string; children: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="ad-btn ad-btn--line">
        <Eye aria-hidden="true" />
        {children}
      </Dialog.Trigger>
      <Dialog.Portal container={adminRoot}>
        <Dialog.Backdrop className="ad-backdrop" />
        <Dialog.Popup className="ad-dialog ad-dialog--wide">
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="ad-h2 pl-2">Email preview</Dialog.Title>
            <div className="ad-actions">
              <a href={href} target="_blank" rel="noopener" className="ad-btn ad-btn--quiet">
                New tab
                <span className="sr-only"> (opens the preview in a new tab)</span>
              </a>
              <Dialog.Close className="ad-btn ad-btn--quiet ad-btn--icon" aria-label="Close preview">
                <X aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>
          {/* No scripts, forms or top navigation: links in the email open in a new tab. */}
          <iframe src={href} title="Email preview" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
