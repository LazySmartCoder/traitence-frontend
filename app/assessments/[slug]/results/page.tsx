import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ResultsView } from "@/components/results/results-view"
import { ResultsGate } from "@/components/results/results-gate"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { getAssessment } from "@/lib/assessments"
import { MODULES, slugFromParam } from "@/lib/module-codes"
import "@/app/certificate/certificate.css"

export function generateStaticParams() {
  return MODULES.flatMap((m) => [{ slug: m.code }, { slug: m.slug }])
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const a = slug ? getAssessment(slug) : undefined
  return a ? { title: `${a.title} report`, robots: { index: false } } : {}
}

export default async function ResultsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const a = slug ? getAssessment(slug) : undefined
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
