import type { Metadata } from "next"
import { AssessmentRunner } from "@/components/runner/assessment-runner"
import { getAssessment } from "@/lib/assessments"

export const metadata: Metadata = {
  title: "Taking: Intelligence & Cognitive Ability",
  robots: { index: false },
}

export default function IntelligenceCognitiveTakePage() {
  const a = getAssessment("logical-reasoning")
  if (!a) return null
  return <AssessmentRunner assessment={a} />
}
