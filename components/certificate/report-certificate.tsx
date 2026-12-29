"use client"

import { Geist_Mono } from "next/font/google"
import type { Ref } from "react"

import type { Assessment } from "@/lib/assessments"
import { useAuth } from "@/lib/auth"
import { moduleCodeForSlug } from "@/lib/module-codes"

import { CertificateCard } from "./certificate-card"

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
})

function resolveRecipientName(user: { name?: string | null; email?: string | null } | null) {
  const name = (user?.name || "").trim()
  if (name) return name
  const email = (user?.email || "").trim()
  if (email.includes("@")) {
    const local = email.split("@")[0].replace(/[._-]/g, " ").trim()
    if (local) {
      return local
        .split(/\s+/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    }
  }
  return "Traitence Member"
}

const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || "https://traitence.me").replace(/\/+$/, "")

export function ReportCertificate({ assessment, result, cardRef }: { assessment: Assessment; result: any; cardRef?: Ref<HTMLElement> }) {
  const { user } = useAuth()
  const code = String(moduleCodeForSlug(assessment.slug) ?? assessment.slug).toUpperCase()
  const serverRecipient = typeof result?.recipientName === "string" ? result.recipientName.trim() : ""
  const recipientName = serverRecipient || resolveRecipientName(user)

  const completedMatch = Array.isArray(user?.completed)
    ? user.completed.find((item) => String(item.module_id).toUpperCase() === code)
    : undefined

  const reportUid = String(result?.reportUid || completedMatch?.report_uid || "").trim()
  const reportId = result?.reportId || completedMatch?.report_id || ""
  const assessmentId = reportUid || (reportId ? String(reportId) : `${code}`)

  const completedMs =
    Number(result?.completedAt) ||
    (completedMatch?.completed_at ? Date.parse(completedMatch.completed_at) : 0)
  const completedDate = new Date(Number.isFinite(completedMs) && completedMs > 0 ? completedMs : Date.now())
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

  const assessmentFullName =
    String(result?.report?.module_name || completedMatch?.module_name || assessment.title || "").trim() ||
    `Traitence ${code} Assessment`

  const isIQ = code === "IQ"
  const rawScore = isIQ
    ? Number(result?.iq?.traitence_iq?.score ?? result?.iq?.overall?.weighted_cognitive_score ?? result?.overall ?? 0)
    : Number(result?.overall ?? 0)
  const overallScore = Number.isFinite(rawScore) ? String(Math.round(rawScore)) : "0"

  return (
    <section aria-label="Certificate of Completion" className="flex flex-col gap-4">
      <div className={`${geistMono.variable} w-full`} style={{ containerType: "inline-size" }}>
        <CertificateCard
          cardRef={cardRef}
          recipientName={recipientName}
          assessmentName={assessmentFullName}
          statementDetail={
            isIQ
              ? undefined
              : "a structured Traitence assessment of your reasoning style, behavioral tendencies, and personal strengths."
          }
          overallScore={overallScore}
          scoreUnit={isIQ ? "IQ" : "/100"}
          secondaryLabel="Module"
          secondaryValue={code}
          secondarySuffix=""
          completedDate={completedDate}
          credentialLabel="Assessment ID"
          credentialId={assessmentId}
          verifyUrl={`${SITE_ORIGIN}/assessments/verify/${encodeURIComponent(assessmentId)}`}
        />
      </div>
    </section>
  )
}
