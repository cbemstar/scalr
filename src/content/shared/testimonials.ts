/**
 * Real testimonials — public LinkedIn recommendations for Karan, copied verbatim from the
 * live site (scalr.co.nz). Shared by every site version. No photos: cards use initials.
 */
export type Recommendation = {
  id: string
  quote: string
  name: string
  /** Title · company, as shown on LinkedIn. */
  role: string
  /** How they know Karan. */
  relationship: string
  /** Month + year of the recommendation. */
  date: string
}

export const recommendationsSource =
  "Quotes are from public LinkedIn recommendations. Happy to connect prospects with referees when it helps."

export const recommendations: Recommendation[] = [
  {
    id: "matt-innes",
    quote:
      "I have the pleasure of being Karan’s manager and have been consistently impressed by the breadth of his digital marketing capability and the depth of his thinking. He has a rare ability to connect platforms, systems, and data in ways that unlock genuinely valuable insights for clients. Karan has grown into a sharp strategic thinker who can translate current marketing theory into practical, technically-sound solutions that actually move the needle. His passion for AI has been a standout.",
    name: "Matt Innes",
    role: "Strategic Partner · Strategy Creative; Co-founder · Refold, Out Of Office",
    relationship: "Manager",
    date: "Dec 2025",
  },
  {
    id: "mark-bridgwater",
    quote:
      "Karan is the perfect balance of technician and innovator. He has such a solid foundation of technical ability, which is woven with cutting-edge research and strategies in new and emerging technologies. I couldn’t recommend Karan more. He was a pleasure to sit next to in two different agencies, and I know he would be an asset to any team requiring an SEO/GEO, AI and digital marketing specialist—with Webflow development skills to boot.",
    name: "Mark Bridgwater",
    role: "Senior Designer · Strategy",
    relationship: "Colleague",
    date: "Mar 2026",
  },
  {
    id: "chris-flack",
    quote:
      "I’ve really enjoyed working with Karan. He combines digital marketing thinking with hands-on capability across Webflow and AI, which is a rare mix. He understands strategy, is genuinely passionate about AI, and is an avid learner and thoughtful thinker. Smart, reliable, and easy to work with. Any team looking for a digitally fluent, forward-focused marketer would be lucky to have him.",
    name: "Chris Flack",
    role: "Design Director · Strategy Creative · D&AD · PDINZ",
    relationship: "Colleague",
    date: "Feb 2026",
  },
  {
    id: "jeremy-caird",
    quote:
      "Karan is a gifted problem solver with a rare combination of knowledge, determination, and a willingness to please. I engaged Karan as a freelance digital specialist to automate processes in my Salesforce org in early 2020. Following a successful result, I used his services again to upgrade my website and configure my Google Ads account. Karan went above and beyond to deliver the required outcomes and was professional and diligent throughout the process.",
    name: "Jeremy Caird",
    role: "Owner · PixelWheels; Principal · Vast Digital Billboards",
    relationship: "Client",
    date: "May 2020",
  },
  {
    id: "courtney-hubbard",
    quote:
      "I had the pleasure of working with Karan for eight months at HR Profiling Solutions. Karan was wonderful to work with, he was motivated, reliable and brought outstanding expertise to the role of Digital Marketing Specialist. During his time at HRP, Karan was dedicated to the role and was always looking to further his knowledge. He excelled as a Google Ads specialist and was also willing to engage in other tasks that extend past the scope of his role, like content marketing and design. Karan would be a great asset to any company!",
    name: "Courtney Hubbard",
    role: "Digital Marketing Strategist · Gallagher Security",
    relationship: "Colleague",
    date: "Jun 2020",
  },
]

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}
