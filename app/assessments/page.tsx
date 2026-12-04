import type { Metadata } from "next"
import { AssessmentExplorer } from "@/components/assessment-explorer"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { categories, type CategoryId } from "@/lib/assessments"

export const metadata: Metadata = {
  title: "All assessments",
  description: "Browse 20 free, research-informed assessments across intelligence, personality, psychology, behaviour and mental strength.",
}

export default async function AssessmentsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams
  const initial = categories.some((c) => c.id === category) ? (category as CategoryId) : "all"
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-12 md:py-20">
        <div className="flex max-w-2xl flex-col gap-4">
          <h1 className="text-balance text-5xl font-semibold tracking-tight md:text-6xl">The assessment library</h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            Every assessment is free, takes under ten minutes and ends with a detailed report. Your answers never leave this device.
          </p>
        </div>
        <AssessmentExplorer key={initial} initial={initial} />
      </main>
      <SiteFooter />
    </>
  )
}
