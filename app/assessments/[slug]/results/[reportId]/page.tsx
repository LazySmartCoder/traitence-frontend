import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ResultsGate } from "@/components/results/results-gate"
import { ResultsView } from "@/components/results/results-view"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { getAssessment } from "@/lib/assessments"
import { ReportDetailProvider } from "@/lib/report-detail"
import { slugFromParam } from "@/lib/module-codes"
import "@/app/certificate/certificate.css"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string; reportId: string }> }): Promise<Metadata> {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const a = slug ? getAssessment(slug) : undefined
  return a ? { title: `${a.title} report`, robots: { index: false } } : {}
}

export default async function ReportResultsPage({ params }: { params: Promise<{ slug: string; reportId: string }> }) {
  const { slug: param, reportId } = await params
  const slug = slugFromParam(param)
  const a = slug ? getAssessment(slug) : undefined
  if (!a || !reportId) notFound()
  return (
    <>
      <SiteHeader />
      <main>
        <ReportDetailProvider reportRef={reportId}>
          <ResultsGate assessment={a}>
            <ResultsView assessment={a} />
          </ResultsGate>
        </ReportDetailProvider>
      </main>
      <SiteFooter />
    </>
  )
}
