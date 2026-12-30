/**
 * A written report on a client's Google Ads, shown at the top of their private dashboard.
 *
 * It's prepared outside the admin (from the account's own numbers), pasted into the client's Report
 * tab as JSON, checked by Karan as a draft and then published. It lives in the client's private
 * record (lib/v4/clients), never in this repo. A report is a list of sections in reading order; each
 * one can have a short bar chart, a small table and a few short notes.
 */
import { z } from "zod"

const text = (max: number) => z.string().trim().max(max)
const needed = (max: number) => text(max).min(1)
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

const sectionSchema = z.object({
  title: needed(80),
  intro: text(300).default(""),
  chart: z
    .object({
      title: needed(100),
      rows: z.array(z.object({ label: needed(40), value: z.number().min(0), main: z.boolean().default(false) })).min(1).max(8),
      note: text(300).default(""),
    })
    .optional(),
  table: z
    .object({
      /** The first heading can be blank when the rows explain themselves. */
      columns: z.array(text(40)).min(2).max(4),
      rows: z.array(z.array(text(140))).min(1).max(30),
    })
    .refine((t) => t.rows.every((r) => r.length === t.columns.length), "every table row needs one cell per column")
    .optional(),
  items: z.array(z.object({ title: text(120).default(""), text: needed(700) })).max(10).default([]),
  note: text(400).default(""),
})

export const reportSchema = z.object({
  from: day,
  to: day,
  /** The answer in one or two short sentences. */
  title: needed(160),
  intro: text(600).default(""),
  /** The headline numbers, as they should read ("$180", "42"). */
  stats: z.array(z.object({ value: needed(16), label: needed(60) })).max(4).default([]),
  /** One line for the yellow note. */
  takeaway: text(200).default(""),
  sections: z.array(sectionSchema).max(10).default([]),
  /** Where the numbers came from and when they were read. */
  footnote: text(500).default(""),
})

export type ReportContent = z.infer<typeof reportSchema>
export type ReportSection = ReportContent["sections"][number]

export type ClientReport = ReportContent & {
  savedAt: string
  /** Empty while it's a draft that only the admin can see. */
  publishedAt?: string
}

/** Only what's typed in the Report tab, without the dates the site adds. */
export function reportJson(r: ClientReport) {
  return JSON.stringify(reportSchema.parse(r), null, 2)
}

/** Invented numbers for /clients/sample. */
export const SAMPLE_REPORT: ClientReport = {
  savedAt: "2026-12-16T00:00:00.000Z",
  publishedAt: "2026-12-16T00:00:00.000Z",
  from: "2026-12-02",
  to: "2026-12-15",
  title: "Your ads brought 4 bookings in two weeks, and the clicks are getting cheaper.",
  intro: "This covers the first two weeks after the new ads went on. Here's what changed, and what I'd do next.",
  stats: [
    { value: "210", label: "clicks on your ads" },
    { value: "$300", label: "spent on ads" },
    { value: "$1.43", label: "average cost of a click" },
    { value: "4", label: "bookings from an ad click" },
  ],
  takeaway: "Fewer wasted clicks, and more people looking at dates.",
  sections: [
    {
      title: "What the ads are adding",
      intro: "The ads brought more people to your booking page than any other source.",
      chart: {
        title: "People who reached the booking page",
        rows: [
          { label: "Google Ads", value: 60, main: true },
          { label: "Came direct", value: 45, main: false },
          { label: "Google, unpaid", value: 25, main: false },
          { label: "Social media", value: 10, main: false },
        ],
        note: "Google Analytics, 2 to 15 December.",
      },
      items: [{ title: "What I can't claim", text: "Two more bookings came from people who typed in your address. I haven't counted those for the ads." }],
      note: "",
    },
    {
      title: "Before and after",
      intro: "Two weeks each, with the same daily budget.",
      table: {
        columns: ["", "Before", "After"],
        rows: [
          ["Clicks", "190", "210"],
          ["Spent", "$304", "$300"],
          ["Average cost of a click", "$1.60", "$1.43"],
          ["Bookings from an ad click", "2", "4"],
        ],
      },
      items: [{ title: "", text: "It's a small number of bookings, so I'd want a full month before reading much into the difference." }],
      note: "",
    },
    {
      title: "What people searched",
      intro: "",
      table: {
        columns: ["Search", "Clicks", "Cost"],
        rows: [
          ["campervan hire near me", "70", "$98"],
          ["two person campervan", "40", "$57"],
          ["sample campers", "20", "$18"],
          ["Searches Google doesn't name", "80", "$127"],
        ],
      },
      items: [],
      note: "Google hides some searches to protect people's privacy.",
    },
    {
      title: "What I'd do next",
      intro: "",
      items: [
        { title: "Check the searches each week", text: "and stop paying for the ones that don't suit you." },
        { title: "Keep the budget where it is", text: "until there's a full month of bookings to go on." },
      ],
      note: "",
    },
  ],
  footnote: "Made-up numbers, to show the layout.",
}
