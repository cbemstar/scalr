import { AboutBanner } from "@/components/v3/home/about-banner"
import { Articles } from "@/components/v3/home/articles"
import { Faq } from "@/components/v3/home/faq"
import { Hero } from "@/components/v3/home/hero"
import { Logos } from "@/components/v3/home/logos"
import { Projects } from "@/components/v3/home/projects"
import { Services } from "@/components/v3/home/services"
import { Testimonials } from "@/components/v3/home/testimonials"

export default function V3HomePage() {
  return (
    <>
      <Hero />
      <Logos />
      <AboutBanner />
      <Projects />
      <Services />
      <Testimonials />
      <Articles />
      <Faq />
    </>
  )
}
