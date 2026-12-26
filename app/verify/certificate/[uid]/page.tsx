import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { API_BASE_URL } from "@/lib/api-config"

type VerifyPayload = {
  valid: boolean
  certificate?: {
    certificate_id: string
    report_uid: string
    recipient_name: string
    module_id: string
    module_name: string
    completed_at: string | null
    verify_url: string
  }
  detail?: string
}

async function getCertificate(uid: string): Promise<VerifyPayload | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/certificates/verify/${encodeURIComponent(uid)}/`, { cache: "no-store" })
    if (!res.ok) return null
    return (await res.json()) as VerifyPayload
  } catch {
    return null
  }
}

function formatDate(value?: string | null) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })
}

export async function generateMetadata({ params }: { params: Promise<{ uid: string }> }): Promise<Metadata> {
  const { uid } = await params
  const data = await getCertificate(uid)
  const cert = data?.certificate
  return cert
    ? {
        title: `Certificate ${cert.certificate_id}`,
        description: `Verify the authenticity of a Traitence Certificate of Completion for ${cert.recipient_name}.`,
        robots: { index: false, follow: true },
      }
    : { title: "Certificate verification", robots: { index: false, follow: false } }
}

export default async function VerifyCertificatePage({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params
  const data = await getCertificate(uid)
  if (!data) notFound()
  const cert = data.certificate
  if (!data.valid || !cert) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 pt-8 pb-20 md:pt-10 md:pb-28">
          <p className="text-sm font-medium text-primary">Certificate verification</p>
          <h1 className="text-4xl font-semibold tracking-tight">Certificate not found</h1>
          <p className="leading-relaxed text-muted-foreground">We could not verify this certificate ID. Please check the link or scan the QR code on the original certificate.</p>
        </main>
        <SiteFooter />
      </>
    )
  }

  const completed = formatDate(cert.completed_at)
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-3xl flex-col gap-10 px-5 pt-8 pb-16 md:pt-10 md:pb-24">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-primary">Certificate verification</p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">Verified certificate</h1>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            This page confirms the authenticity of a Traitence Certificate of Completion.
          </p>
        </div>

        <section className="overflow-hidden rounded-3xl border border-[#244B37]/15 bg-[#F7F8F5]">
          <div className="h-1.5 bg-[#244B37]" />
          <div className="flex flex-col gap-8 p-7 md:p-10">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-sm font-semibold lowercase tracking-wide text-[#244B37]">traitence</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">Decode Yourself</p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#244B37]/20 bg-white px-4 py-2 text-sm font-medium text-[#244B37]">
                <span className="size-2 rounded-full bg-[#244B37]" aria-hidden="true" />
                Authentic certificate
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Certificate of Completion</p>
              <p className="text-3xl font-semibold tracking-tight text-[#16241C] md:text-4xl">{cert.recipient_name}</p>
              <p className="text-base leading-relaxed text-[#33423a]">
                has successfully completed the <span className="font-semibold text-[#16241C]">{cert.module_name}</span> assessment.
              </p>
            </div>

            <dl className="grid gap-5 border-t border-[#244B37]/10 pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Date of completion</dt>
                <dd className="mt-2 text-sm font-medium text-foreground">{completed ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Certificate ID</dt>
                <dd className="mt-2 font-mono text-sm font-medium text-foreground">{cert.certificate_id}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Assessment</dt>
                <dd className="mt-2 text-sm font-medium text-foreground">{cert.module_name}</dd>
              </div>
            </dl>

            <p className="text-xs leading-relaxed text-muted-foreground">
              This certificate recognises completion of a Traitence self-discovery assessment. Traitence assessments are research-informed tools for reflection and growth and are not clinical diagnoses or academic accreditations.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}