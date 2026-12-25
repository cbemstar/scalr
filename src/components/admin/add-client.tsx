"use client"

/** Add a client by hand, or import one from a prepared file. Nothing is sent either way. */
import { Dialog } from "@base-ui/react/dialog"
import { Tabs } from "@base-ui/react/tabs"
import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { ActionForm, Submit } from "./action-form"
import { adminRoot } from "./overlay"
import { Field } from "./ui"

const ENDPOINT = "/api/clients/admin"

export function AddClient({ open: startOpen }: { open: boolean }) {
  const [open, setOpenState] = useState(startOpen)
  const router = useRouter()
  /** Closing also clears ?add=1, so the search can open this again and a reload doesn't. */
  const setOpen = (to: boolean) => {
    setOpenState(to)
    if (!to && startOpen) router.replace("/admin/clients", { scroll: false })
  }
  const [json, setJson] = useState("")
  return (
    <Dialog.Root open={open} onOpenChange={(o) => setOpen(o)}>
      <Dialog.Trigger className="ad-btn ad-btn--ink">
        <Plus aria-hidden="true" />
        Add a client
      </Dialog.Trigger>
      <Dialog.Portal container={adminRoot}>
        <Dialog.Backdrop className="ad-backdrop" />
        <Dialog.Popup className="ad-dialog !w-[min(620px,calc(100vw-24px))]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="ad-h2">Add a client</Dialog.Title>
              <Dialog.Description className="ad-muted mt-1">
                Nothing is sent. The welcome email goes only when you press Send on their page.
              </Dialog.Description>
            </div>
            <Dialog.Close className="ad-btn ad-btn--quiet ad-btn--icon -mt-2 -mr-2 shrink-0" aria-label="Close">
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Tabs.Root defaultValue="form">
            <Tabs.List className="ad-filters w-fit" aria-label="How to add the client">
              <Tabs.Tab value="form" className="ad-filter">
                Fill it in
              </Tabs.Tab>
              <Tabs.Tab value="import" className="ad-filter">
                Import a file
              </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="form" keepMounted className="outline-none">
              <ActionForm endpoint={ENDPOINT} action="create" className="ad-form" onDone={() => setOpenState(false)}>
                <div className="ad-fields ad-fields--2">
                  <Field id="new-business" label="Business">
                    <input id="new-business" name="business" className="ad-input" required maxLength={160} />
                  </Field>
                  <Field id="new-name" label="Contact name">
                    <input id="new-name" name="name" className="ad-input" required maxLength={120} />
                  </Field>
                  <Field id="new-email" label="Email">
                    <input id="new-email" name="email" type="email" className="ad-input" maxLength={200} />
                  </Field>
                  <Field id="new-fee" label="Monthly fee, NZD">
                    <input id="new-fee" name="fee" className="ad-input" inputMode="decimal" defaultValue="1200" />
                  </Field>
                  <Field id="new-goal" label="Their goal, in their words">
                    <input id="new-goal" name="goal" className="ad-input" maxLength={300} placeholder="More bookings over summer" />
                  </Field>
                  <Field id="new-word" label="What counts as a result" hint="One word: booking, enquiry, lead">
                    <input
                      id="new-word"
                      name="leadWord"
                      className="ad-input"
                      maxLength={20}
                      defaultValue="lead"
                      aria-describedby="new-word-hint"
                    />
                  </Field>
                </div>
                <Submit busyText="Adding" className="w-fit">
                  Add client
                </Submit>
              </ActionForm>
            </Tabs.Panel>
            <Tabs.Panel value="import" keepMounted className="outline-none">
              <ActionForm endpoint={ENDPOINT} action="import" className="ad-form" onDone={() => setOpenState(false)}>
                <Field
                  id="new-json"
                  label="Client file (JSON)"
                  hint="Paste it, or choose the file. The client arrives with their check-up, changes and monthly numbers already in."
                >
                  <textarea
                    id="new-json"
                    name="json"
                    className="ad-input !max-h-[36vh] !min-h-40 font-sk-mono"
                    spellCheck={false}
                    required
                    aria-describedby="new-json-hint"
                    value={json}
                    onChange={(e) => setJson(e.target.value)}
                  />
                </Field>
                <div className="ad-actions">
                  <Submit busyText="Importing">Import client</Submit>
                  <label className="ad-btn ad-btn--line has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-sk-accent">
                    Choose a file
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="sr-only"
                      onChange={(e) => {
                        void e.target.files?.[0]?.text().then(setJson)
                        e.target.value = ""
                      }}
                    />
                  </label>
                </div>
              </ActionForm>
            </Tabs.Panel>
          </Tabs.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
