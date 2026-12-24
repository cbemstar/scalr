import { cn } from "@/lib/utils"

import { storckFonts } from "../v4/fonts"
import "../v4/v4.css"

/** One home on its own, without the site's menu or footer, for sharing or placing in another website. */
export default function Home3dLayout({ children }: { children: React.ReactNode }) {
  return <div className={cn("storck relative min-h-dvh overflow-x-clip font-sk-sans", storckFonts)}>{children}</div>
}
