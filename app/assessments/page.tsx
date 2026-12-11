import type { Metadata } from "next"
import { AssessmentExplorer } from "@/components/assessment-explorer"
import { SiteFooter, SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "All assessments",
  description:
    "Explore 20 free, research-informed assessments across intelligence, personality, psychology, behaviour and mental strength.",
}

export default function AssessmentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-16 md:py-24">
        <div className="flex flex-col gap-3">
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            Twenty ways to know yourself better.
          </h1>
          <p className="w-full text-pretty leading-relaxed text-muted-foreground">
            Pick any that sparks your curiosity — start with IQ, or explore a few — and discover a little more about
            yourself each time.
          </p>
        </div>
        <AssessmentExplorer />
      </main>
      <SiteFooter />
    </>
  )
}
