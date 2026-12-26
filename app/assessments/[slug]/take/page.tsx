import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AssessmentRunner } from "@/components/runner/assessment-runner"
import { getAssessment } from "@/lib/assessments"
import { MODULES, slugFromParam } from "@/lib/module-codes"

export function generateStaticParams() {
  return MODULES.flatMap((m) => [{ slug: m.code }, { slug: m.slug }])
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const a = slug ? getAssessment(slug) : undefined
  return a ? { title: `Taking: ${a.title}`, robots: { index: false } } : {}
}

export default async function TakePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const a = slug ? getAssessment(slug) : undefined
  if (!a) notFound()
  return <AssessmentRunner assessment={a} />
}
