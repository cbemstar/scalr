/**
 * /renders upload form: the Send button. The dark fill closes onto the dot at its right end, which
 * becomes the spinner, while the words stay where the label was. Once the server has confirmed the
 * order it turns green with a tick and opens out again. After a failed send it opens as "Try again".
 * Styles: `.sk-send` in src/app/v4/v4.css. The button never disables itself, so focus stays on it.
 */
import { ArrowRight } from "../icons"

export type SendState = "idle" | "sending" | "landed" | "sent" | "error"

const WORDS: Record<SendState, string> = {
  idle: "Send for previews",
  sending: "Sending your plans",
  landed: "Plans received",
  sent: "Plans received",
  error: "Try again",
}

export function SendButton({ state, uploading, describedBy }: { state: SendState; uploading: boolean; describedBy?: string }) {
  const busy = state === "sending" || state === "landed" || state === "sent"
  const label = !busy && uploading ? "Uploading files…" : WORDS[state]
  return (
    <button
      type="submit"
      data-send={state}
      aria-label={label}
      aria-describedby={describedBy}
      aria-disabled={busy || undefined}
      className="sk-send sk-roll-trigger sk-label"
    >
      <span className="sk-send-under" aria-hidden="true">
        {state === "landed" ? WORDS.landed : WORDS.sending}
      </span>
      <span className="sk-send-fill" aria-hidden="true">
        <span className="sk-roll">
          <span>{label}</span>
          <span>{label}</span>
        </span>
        <span className="sk-send-slot">
          <span className="sk-btn-dot" />
          <span className="sk-btn-arrow flex size-[18px] items-center justify-center rounded-full bg-white text-sk-ink">
            <ArrowRight className="size-3" strokeWidth={2.4} />
          </span>
          <span className="sk-send-ring" />
          <span className="sk-send-still">...</span>
          <svg className="sk-send-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </span>
    </button>
  )
}
