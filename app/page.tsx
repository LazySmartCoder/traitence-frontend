import { CategoryStrip } from "@/components/home/category-strip"
import { AiSandbox } from "@/components/home/ai-sandbox"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { Mission } from "@/components/home/mission"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Mission />
        <CategoryStrip />
        <AiSandbox />
        <HowItWorks />
      </main>
      <SiteFooter />
    </>
  )
}
