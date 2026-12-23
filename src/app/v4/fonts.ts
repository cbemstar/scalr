import { Covered_By_Your_Grace, DM_Mono, Plus_Jakarta_Sans } from "next/font/google"

/** STORCK type: Plus Jakarta Sans (UI + headings), DM Mono (labels), Covered By Your Grace (hand). */
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
})
const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-dm-mono",
  display: "swap",
})
const coveredBy = Covered_By_Your_Grace({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-covered-by",
  display: "swap",
})

/** Put on the `.storck` wrapper: the site layout and the page for addresses that don't exist. */
export const storckFonts = `${plusJakarta.variable} ${dmMono.variable} ${coveredBy.variable}`
