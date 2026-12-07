import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ResultsView } from "@/components/results/results-view"
import { ResultsGate } from "@/components/results/results-gate"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { assessments, getAssessment } from "@/lib/assessments"
import { moduleCodeForSlug, slugFromParam } from "@/lib/module-codes"

export function generateStaticParams() {
  const codes = assessments.map((a) => ({ slug: moduleCodeForSlug(a.slug) ?? a.slug }))
  const slugs = assessments.map((a) => ({ slug: a.slug }))
  return [...codes, ...slugs]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: param } = await params
  const slug = slugFromParam(param) ?? param
  const a = getAssessment(slug)
  return a ? { title: `${a.title} report`, robots: { index: false } } : {}
}

export default async function ResultsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: param } = await params
  const slug = slugFromParam(param) ?? param
  const a = getAssessment(slug)
  if (!a) notFound()
  return (
    <>
      <SiteHeader />
      <main>
        <ResultsGate assessment={a}>
          <ResultsView assessment={a} />
        </ResultsGate>
      </main>
      <SiteFooter />
    </>
  )
}
