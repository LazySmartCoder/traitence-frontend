"use client"

import { Loader2, Sparkles } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"

import { type Assessment } from "@/lib/assessments"
import { apiFetch } from "@/lib/api-client"
import { useAuth } from "@/lib/auth"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { needsDetailedInsights } from "@/lib/report-insights"
import { useReportDetail, useReportDetailFetch } from "@/lib/report-detail"
import { saveResult, useHydrated, useResult } from "@/lib/store"
import { Checkout } from "@/components/checkout/checkout"
import { SessionGate } from "@/components/auth/session-gate"
import { FreeReportExperience, scrollToPlusPlan } from "@/components/results/free-report-experience"

type GateStatus = "loading" | "allowed" | "locked"

export function ResultsGate({ assessment, children }: { assessment: Assessment; children: ReactNode }) {
  const hydrated = useHydrated()
  const { user, loading } = useAuth()
  const storedResult = useResult(assessment.slug) as any
  const contextDetail = useReportDetail()
  const fallbackDetail = useReportDetailFetch(contextDetail ? null : storedResult?.reportUid ?? null)
  const detail = contextDetail ?? fallbackDetail
  const result = detail.result ?? storedResult
  const detailLoading = detail.loading
  const [status, setStatus] = useState<GateStatus>("loading")
  const [unlockedLocally, setUnlockedLocally] = useState(false)
  const [regeneratedInsights, setRegeneratedInsights] = useState<any[] | null>(null)
  const [regeneratedFor, setRegeneratedFor] = useState<number | string | null>(null)
  const [pollTimedOut, setPollTimedOut] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const serverUnlocked = Boolean(detail?.result?.unlocked || detail?.result?.purchased)
  const canViewFull = serverUnlocked || Boolean(user?.subscribed) || unlockedLocally
  const serverReportStatus =
    detail?.result && typeof detail.result.reportStatus === "string" ? detail.result.reportStatus : null
  const reportStatus = serverReportStatus ?? result?.reportStatus ?? result?.report?.report_status ?? "ready"
  const awaitingFullReport = Boolean(canViewFull && serverReportStatus && serverReportStatus !== "ready")

  useEffect(() => {
    if (!hydrated || loading || detailLoading) return

    if (!result) {
      setStatus("allowed")
      return
    }

    setStatus(canViewFull ? "allowed" : "locked")
  }, [hydrated, loading, detailLoading, result, canViewFull])

  useEffect(() => {
    if (!awaitingFullReport) {
      setPollTimedOut(false)
      return
    }
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      if (Date.now() - startedAt > 5 * 60 * 1000) {
        window.clearInterval(timer)
        setPollTimedOut(true)
        return
      }
      detail.reload?.()
    }, 4000)
    return () => window.clearInterval(timer)
  }, [awaitingFullReport, detail.reload])

  useEffect(() => {
    if (!hydrated || !user || !canViewFull || reportStatus !== "ready" || !result || !result.reportId || code === "IQ" || result.insightsRegeneratedAt || regeneratedFor === result.reportId) return
    const currentInsights = result.question_insights ?? result.report?.question_insights
    if (!needsDetailedInsights(currentInsights)) return
    let active = true
    apiFetch(`/assessments/reports/${result.reportId}/insights/`, {
      method: "POST",
      body: JSON.stringify({ module_id: code }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !Array.isArray(json?.question_insights) || !json.question_insights.length) return
        setRegeneratedInsights(json.question_insights)
        setRegeneratedFor(result.reportId)
        saveResult(assessment.slug, {
          ...result,
          question_insights: json.question_insights,
          report: { ...(result.report ?? {}), question_insights: json.question_insights },
          questions: json.questions ?? result.questions,
          answers: json.answers ?? result.answers,
          insightsRegeneratedAt: Date.now(),
        } as any)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [assessment.slug, canViewFull, code, hydrated, regeneratedFor, reportStatus, result, user])

  const handleRetryFullReport = async () => {
    setRetrying(true)
    setPollTimedOut(false)
    try {
      const path = result?.reportUid
        ? `/assessments/reports/uid/${encodeURIComponent(String(result.reportUid))}/?retry=1`
        : result?.reportId
          ? `/assessments/reports/id/${result.reportId}/?retry=1`
          : null
      if (path) await apiFetch(path)
    } catch {
    } finally {
      setRetrying(false)
      detail.reload?.()
    }
  }

  if (!hydrated || loading || detailLoading || status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
        Loading Report...
      </div>
    )
  }

  if (detail?.error) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-5 pt-8 pb-24 text-center md:pt-10">
        <h1 className="text-3xl font-semibold tracking-tight">Report not available</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{detail.error}</p>
        <a href="/you" className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background">Back to your profile</a>
      </div>
    )
  }

  if (awaitingFullReport) {
    const failed = reportStatus === "failed"
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
        {failed || pollTimedOut ? (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">
              {failed ? "Report generation needs another try" : "Still preparing your full report"}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {failed
                ? "We couldn't finish writing your complete report just now. Your purchase is safe — retry to generate it again."
                : "This is taking longer than usual. Check again now — your full report will appear here as soon as it finishes."}
            </p>
            <button
              type="button"
              onClick={handleRetryFullReport}
              disabled={retrying}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background disabled:opacity-60"
            >
              {retrying && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {failed ? "Retry full report" : "Check again"}
            </button>
          </>
        ) : (
          <>
            <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden="true" />
            <h1 className="text-2xl font-semibold tracking-tight">Payment confirmed — writing your complete report</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              We are generating your dimension deep dives, cross-question patterns, archetype, and question-by-question analysis. This usually takes a minute or two, and this page updates automatically.
            </p>
          </>
        )}
      </div>
    )
  }

  if (status === "allowed") return <>{children}</>

  return (
    <>
      <FreeReportExperience
        assessment={assessment}
        moduleCode={code}
        result={result}
        checkoutSlot={
          <SessionGate allowSignup containerClassName="max-w-xl">
            <Checkout
              assessment={assessment}
              embedded
              onUnlocked={() => {
                setUnlockedLocally(true)
                detail.reload?.()
                setStatus("allowed")
              }}
            />
          </SessionGate>
        }
      />
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-5" data-print-hide>
        <button
          type="button"
          onClick={scrollToPlusPlan}
          className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/10 transition-transform hover:scale-[1.02] hover:bg-neutral-800 active:scale-[0.99]"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Unlock for free
        </button>
      </div>
    </>
  )
}
