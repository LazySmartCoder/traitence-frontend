import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ResultsView } from "@/components/results/results-view"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { assessments, getAssessment } from "@/lib/assessments"

export function generateStaticParams() {
  return assessments.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = getAssessment(slug)
  return a ? { title: `${a.title} report`, robots: { index: false } } : {}
}

export default async function ResultsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = getAssessment(slug)
  if (!a) notFound()
  return (
    <>
      <SiteHeader />
      <main>
        <ResultsView assessment={a} />
      </main>
      <SiteFooter />
    </>
  )
}
