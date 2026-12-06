import { AssessmentExplorer } from "@/components/assessment-explorer"
import { CategoryStrip } from "@/components/home/category-strip"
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
        <HowItWorks />
        <section
          id="explore"
          className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-10 px-5 py-16 md:py-24"
          aria-labelledby="all-title"
        >
          <div className="flex flex-col gap-3">
            <h2 id="all-title" className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
              Twenty ways to know yourself better.
            </h2>
            <p className="w-full text-pretty leading-relaxed text-muted-foreground">
              Pick any that sparks your curiosity — start with IQ, or explore a few — and discover a little more about
              yourself each time.
            </p>
          </div>
          <AssessmentExplorer />
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
