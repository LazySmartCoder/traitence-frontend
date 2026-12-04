import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AssessmentRunner } from "@/components/runner/assessment-runner"
import { assessments, getAssessment } from "@/lib/assessments"

export function generateStaticParams() {
  return assessments.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = getAssessment(slug)
  return a ? { title: `Taking: ${a.title}`, robots: { index: false } } : {}
}

export default async function TakePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = getAssessment(slug)
  if (!a) notFound()
  return <AssessmentRunner assessment={a} />
}
