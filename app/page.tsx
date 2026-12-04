import { AssessmentExplorer } from "@/components/assessment-explorer"
import { CategoryStrip } from "@/components/home/category-strip"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <CategoryStrip />
        <HowItWorks />
        <section className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pb-24" aria-labelledby="all-title">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-primary">The library</p>
            <h2 id="all-title" className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
              Twenty ways to know yourself better.
            </h2>
          </div>
          <AssessmentExplorer />
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
