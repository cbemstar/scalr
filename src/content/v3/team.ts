/**
 * Team (for the phase 2 About page) — Luxina template people, kept as placeholders.
 * TODO: replace with the real Scalr team (Karan + collaborators) and real photos.
 */
import type { ImageAsset } from "./home"

export type TeamMember = {
  name: string
  role: string
  image: ImageAsset
  placeholder: true
}

const member = (name: string, role: string, file: string, width: number): TeamMember => ({
  name,
  role,
  image: { src: `/v3/${file}`, alt: `Portrait of ${name}`, width, height: 1200 },
  placeholder: true,
})

export const team: TeamMember[] = [
  // TODO: replace with real team member
  member("Maya Collins", "Founder & Creative Director", "aboutpage-team-1.png", 800),
  // TODO: replace with real team member
  member("Liam Hart", "Strategy Lead", "aboutpage-team-2.jpg", 800),
  // TODO: replace with real team member
  member("Sophie Nguyen", "Senior Brand Designer", "aboutpage-team-3.jpg", 906),
  // TODO: replace with real team member
  member("Ethan Ramirez", "Web Designer", "aboutpage-team-4.jpg", 904),
  // TODO: replace with real team member
  member("Chloe Bennett", "Project Manager", "aboutpage-team-5.jpg", 800),
  // TODO: replace with real team member
  member("Noah Patel", "Front-End Developer", "aboutpage-team-6.jpg", 904),
]

export const teamSection = {
  eyebrow: "Our Team",
  title: "The people behind the craft",
  lead: "A tight-knit team of strategists, designers, and developers — united by a shared passion for building brands that connect and inspire.",
  placeholder: true,
} as const
