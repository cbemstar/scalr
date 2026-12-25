"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useState } from "react"

import { useToast } from "./toast"

export function CopyButton({ text, children, look = "line" }: { text: string; children: React.ReactNode; look?: "line" | "quiet" }) {
  const [copied, setCopied] = useState(false)
  const toast = useToast()
  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])
  return (
    <button
      type="button"
      className={`ad-btn ad-btn--${look}`}
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast({ message: `Copying was blocked. The link is ${text}`, tone: "warn" })
        )
      }
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Copied" : children}</span>
    </button>
  )
}
