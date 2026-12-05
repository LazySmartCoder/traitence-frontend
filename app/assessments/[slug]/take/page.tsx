import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AssessmentRunner } from "@/components/runner/assessment-runner"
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
  return a ? { title: `Taking: ${a.title}`, robots: { index: false } } : {}
}

export default async function TakePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: param } = await params
  const slug = slugFromParam(param) ?? param
  const a = getAssessment(slug)
  if (!a) notFound()
  return <AssessmentRunner assessment={a} />
}
