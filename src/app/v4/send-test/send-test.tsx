"use client"

import { useState } from "react"

import { SendButton, type SendState } from "@/components/v4/renders/send-button"

const STATES: SendState[] = ["idle", "sending", "landed", "sent", "error"]
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function SendTest() {
  const [state, setState] = useState<SendState>("idle")
  const [fail, setFail] = useState(false)

  // The same steps and timings as upload-form.tsx, with a pretend 2.5 second send.
  async function run(e: React.FormEvent) {
    e.preventDefault()
    if (state === "sending" || state === "landed" || state === "sent") return
    setState("sending")
    await wait(2500)
    if (fail) return setState("error")
    setState("landed")
    await wait(480)
    setState("sent")
    await wait(1200)
    setState("idle")
  }

  return (
    <div className="sk-container flex max-w-[640px] flex-col gap-4 py-32">
      <h1 className="sk-h4">Send button test</h1>
      <form onSubmit={run} data-testid="run">
        <SendButton state={state} uploading={false} />
      </form>
      <p role="status">Now: {state}</p>
      <button type="button" className="sk-body underline" onClick={() => setFail((f) => !f)}>
        {fail ? "Sends fail" : "Sends work"}
      </button>
      {STATES.map((s) => (
        <SendButton key={s} state={s} uploading={false} />
      ))}
      <SendButton state="idle" uploading />
    </div>
  )
}
