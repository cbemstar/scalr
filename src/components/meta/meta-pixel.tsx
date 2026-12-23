"use client"

import { useEffect } from "react"

import { useSitePath } from "@/components/v4/use-site-path"
import { useAdsChoice } from "@/lib/meta/consent"
import { metaPageView, rememberAdClick, stopMeta } from "@/lib/meta/pixel"

/** Loads Meta's pixel after a yes and sends one page view per public page. Renders nothing. */
export function MetaPixel() {
  const path = useSitePath()
  const choice = useAdsChoice()

  useEffect(() => {
    rememberAdClick()
    if (choice === "granted") metaPageView(path)
    else if (choice === "denied") stopMeta()
  }, [path, choice])

  return null
}
