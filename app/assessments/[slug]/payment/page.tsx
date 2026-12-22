import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SessionGate } from "@/components/auth/session-gate"
import { Checkout } from "@/components/checkout/checkout"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { getAssessment } from "@/lib/assessments"
import { slugFromParam } from "@/lib/module-codes"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const assessment = slug ? getAssessment(slug) : undefined
  return assessment ? { title: `Unlock your ${assessment.title} report`, robots: { index: false } } : {}
}

export default async function PaymentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: param } = await params
  const slug = slugFromParam(param)
  const assessment = slug ? getAssessment(slug) : undefined
  if (!assessment) notFound()
  return (
    <>
      <SiteHeader />
      <main>
        <SessionGate>
          <Checkout assessment={assessment} />
        </SessionGate>
      </main>
      <SiteFooter />
    </>
  )
}
