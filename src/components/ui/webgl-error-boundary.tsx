"use client"

// Part of "Fluid Motion" from Componentry by Harsh Jadhav
// Copyright (c) 2026 Harsh Jadhav. Licensed under MIT: https://github.com/harshjdhv/componentry/blob/main/LICENSE
// Source: https://github.com/harshjdhv/componentry (0fd9e13), via craftwork.design
// Adapted for Scalr: the fallback uses the project's ink/accent tokens and only shows a message
// when one is passed (a hero background should fail quietly to a still gradient).
import * as React from "react"

import { cn } from "@/lib/utils"

interface WebGLErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

export class WebGLErrorBoundary extends React.Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  public state: WebGLErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.props.onError?.(error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <WebGLFallback />
    }
    return this.props.children
  }
}

interface WebGLFallbackProps {
  className?: string
  /** Optional status text. Omit for decorative backgrounds. */
  message?: string
}

export function WebGLFallback({ className, message }: WebGLFallbackProps) {
  return (
    <div
      aria-hidden={message ? undefined : true}
      role={message ? "status" : undefined}
      aria-live={message ? "polite" : undefined}
      className={cn(
        "flex h-full w-full items-center justify-center bg-sk-ink bg-[radial-gradient(ellipse_at_80%_45%,color-mix(in_oklab,var(--sk-accent)_55%,transparent),transparent_60%)] px-4 text-center text-sm text-white/75",
        className
      )}
    >
      {message ? <p>{message}</p> : null}
    </div>
  )
}
