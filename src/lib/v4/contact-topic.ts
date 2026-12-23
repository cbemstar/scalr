import { contactBlock, v4Routes } from "@/content/v4/site"

export type ContactTopic = (typeof contactBlock)["form"]["fields"]["topic"]["options"][number]

/** The topic the contact form starts on, so a visitor on a service page has one less thing to pick. */
export function topicForPath(path: string): ContactTopic | "" {
  if (path === v4Routes.webDesign || path === v4Routes.tradies) return "Website"
  if (path === v4Routes.googleAds) return "Google Ads"
  if (path === v4Routes.seo) return "Local SEO"
  if (path === v4Routes.emailMarketing) return "Email marketing"
  if (path === v4Routes.monthlySupport) return "Monthly support"
  if (path === v4Routes.aiRenders || path.startsWith(`${v4Routes.aiRenders}/`)) return "Renders"
  return ""
}
