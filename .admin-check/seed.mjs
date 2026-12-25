// Made-up jobs and clients in every state, with awkwardly long names, notes and files.
const DAY = 86400e3
const ago = (d) => new Date(Date.now() - d * DAY).toISOString()
export const ID = (n) => `202612${String((n % 28) + 1).padStart(2, "0")}-${(0xa0000000 + n).toString(16)}`
const LONG = "Wainuiomata-Papaioea Regional Residential Developments & Construction Partnership Limited"
const LONGMAIL = "accounts.payable.residential-developments@wainuiomata-papaioea-regional-construction.example"
const names = ["Kōwhai Homes", "Southbank Builders", "Rimu & Co", "Halfmoon Living", "Tide Street Projects", "Fernside Homes", "Quarry Lane", "Northerly Build", "Matai Developments", "Pepper Tree Homes", "Longacre", "Saltwater Homes"]
const people = ["Ana Test", "Ben Sample", "Chloe Example", "Dev Placeholder", "Eli Madeup", "Fay Pretend"]
const files = ["elevations.pdf", "site plan rev C.pdf", "Stage_2_FINAL_final_v7_architectural-elevations-north-south-east-west-with-colour-schedule-and-cladding-notes.pdf"]
export function seed() {
  const images = []
  const img = (id, n, w = 5504, h = 3072) => { const pathname = `renders/finals/${id}/r${n}.webp`; images.push([pathname, "example-street-render.webp"]); return { pathname, label: ["Street view", "Open-plan kitchen, living and dining looking out to the covered deck and the established garden", "Aerial"][n % 3], width: w, height: h } }
  const base = (n, o = {}) => ({ id: ID(n), key: "test-key-not-real-0000", createdAt: ago(n / 2 + 3), updatedAt: ago(n / 2 + 0.05), status: "received", client: { name: people[n % 6], email: `person${n}@example.test`, business: names[n % 12] }, pack: ["single", "builder", "developer", "unsure"][n % 4], notes: "Grey brick, black shiplap. Street view and the living area please.", files: files.slice(0, (n % 3) + 1).map((name) => ({ url: "https://x.test/f", pathname: `renders/uploads/x/${n}`, name, size: 1000, contentType: "application/pdf" })), source: { page: "/renders", utm_source: "google", utm_medium: "cpc", utm_campaign: "nz-house-renders" }, drafts: [], previews: [], termsAcceptedAt: ago(n / 2 + 3), termsVersion: "2026-12-25", ...o })
  const jobs = []
  // 0 comment waiting, long everything
  let id = ID(0); let d = [0, 1, 2].map((k) => img(id, k, k === 1 ? 2048 : 5504, k === 1 ? 1152 : 3072))
  jobs.push(base(0, { client: { name: "Bartholomew Featherstonehaugh-Cholmondeley", email: LONGMAIL, business: LONG }, pack: "developer", status: "preview-sent", drafts: d, previews: d.slice(0, 2), amount: 725000, deposit: { amount: 362500, requestedAt: ago(4), paidAt: ago(3.5), livemode: true }, notes: "Twelve townhouses over two stages.\nhttps://example.test/a-very-long-address-with-no-breaks-in-it-at-all-that-could-push-the-page-sideways-if-it-is-not-wrapped-properly\nPlease match the colour schedule.", comments: [{ id: "c1", at: ago(1), from: "client", image: d[0].pathname, text: "Could the cladding be a touch darker, and the letterbox moved to the left of the drive?" }, { id: "c2", at: ago(0.8), from: "scalr", image: d[0].pathname, text: "Yes to both. New version tomorrow." }, { id: "c3", at: ago(0.05), from: "client", image: "", text: "Thanks. One more: can we see the aerial at dusk?" }] }))
  jobs.push(base(1, { pack: "builder" })) // ask deposit
  jobs.push(base(2, { pack: "single" })) // make drafts
  id = ID(3); d = [img(id, 0), img(id, 1, 2048, 1152), img(id, 2)]
  jobs.push(base(3, { pack: "single", status: "in-review", drafts: d })) // publish
  id = ID(4); d = [img(id, 0), img(id, 1, 2048, 1152)]
  jobs.push(base(4, { pack: "single", status: "paid", drafts: d, previews: [{ ...d[0], fourK: { ...d[0] } }, d[1]], amount: 119000, approvedAt: ago(1), paidAt: ago(0.5), paidVia: "stripe", payment: { sessionId: "cs", paymentIntent: "pi", amount: 119000, currency: "nzd", livemode: true } }))
  id = ID(5); d = [img(id, 0)]
  jobs.push(base(5, { pack: "single", status: "delivered", drafts: d, previews: [{ ...d[0], fourK: { ...d[0] }, delivery: { fourK: "a", hd: "b", web: "c", at: ago(1) } }], amount: 119000, approvedAt: ago(5), paidAt: ago(4), paidVia: "manual", drive: { folderId: "f1", deliveryFolderId: "f2", deliveredAt: ago(3) } }))
  id = ID(6); d = [img(id, 0)]
  jobs.push(base(6, { pack: "builder", status: "preview-sent", drafts: d, previews: d, amount: 249000, approvedAt: ago(1), deposit: { amount: 124500, requestedAt: ago(9), paidAt: ago(8), livemode: false } }))
  jobs.push(base(7, { pack: "developer", deposit: { amount: 275000, requestedAt: ago(2) }, amount: 550000 }))
  jobs.push(base(8, { client: { name: "Solo Person", email: "solo@example.test", business: "" }, notes: "", files: [], termsAcceptedAt: undefined, source: undefined }))
  for (let n = 9; n < 52; n++) jobs.push(base(n, n % 3 ? { status: "delivered", amount: 119000 + n * 1000, paidAt: ago(n), paidVia: "manual", approvedAt: ago(n + 1) } : {}))
  const scope = ["A full audit of the account", "Conversion tracking checked", "A monthly report in plain English"]
  const client = (n, o = {}) => ({ id: ID(100 + n), key: "test-key-not-real-0000", createdAt: ago(60), updatedAt: ago(1), client: { name: people[n % 6], email: `client${n}@example.test`, business: names[n % 12], website: "example.test" }, fee: 120000, startDate: ago(70).slice(0, 10), goal: "More bookings over summer", headline: "", leadWord: "booking", stage: "welcome", scope, welcomeNote: "Please accept my access request.", updates: [], months: [], weeklyEmails: true, ...o })
  const finding = (n) => ({ id: `f${n}`, title: ["Bookings aren't being counted", "The ads only show for about one in six of the people searching for this right now in the area", "The price in the ads doesn't match the website"][n], meaning: "Google can't tell which clicks turn into bookings.", action: "Setting up booking tracking.", status: ["doing", "next", "fixed"][n] })
  const prev = (k) => { const x = new Date(); x.setUTCDate(15); x.setUTCMonth(x.getUTCMonth() - k); return x.toISOString().slice(0, 7) }
  const upd = (n, sent) => ({ id: `u${n}`, date: ago(n + 1).slice(0, 10), at: ago(n + 1), category: ["negatives", "ads", "landing"][n % 3], title: ["86 negative keywords added", "New headlines that say what makes the business different from the larger operators in the region", "Ads now go to the right page"][n % 3], detail: n % 2 ? "" : "The ads no longer show to people looking for jobs or free camping.", ...(sent ? { emailedAt: ago(n) } : {}) })
  const clients = [
    client(0, { client: { name: "Bartholomew Featherstonehaugh-Cholmondeley", email: LONGMAIL, business: LONG, website: "https://www.wainuiomata-papaioea-regional-construction.example/campaigns/summer" }, stage: "setup", welcomeSentAt: ago(50), headline: "Bookings are counted properly now, and nine came from the ads last month.", audit: { summary: "People are searching and clicking. The gap was that bookings weren't counted.", wins: ["Clicks are cheap", "The ads are well written"], findings: [0, 1, 2].map(finding), publishedAt: ago(40) }, updates: [0, 1, 2, 3, 4].map((n) => upd(n, n > 1)), months: [1, 2, 3].map((k) => ({ month: prev(k), spend: 250000 + k * 1000, clicks: 1430 + k, leads: k === 3 ? 0 : 9 + k, note: "", ...(k > 1 ? { emailedAt: ago(k * 20) } : {}) })) }),
    client(1, { client: { name: "Ana Test", email: "", business: "Rimu & Co", website: "" } }),
    client(2),
    client(3, { welcomeSentAt: ago(3), stage: "audit" }),
    client(4, { welcomeSentAt: ago(30), stage: "optimise", audit: { summary: "All good.", wins: [], findings: [], publishedAt: ago(20) } }),
  ]
  return { jobs, clients, images }
}
