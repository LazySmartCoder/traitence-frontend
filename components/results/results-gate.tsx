"use client"

import { motion, useReducedMotion } from "motion/react"
import { BadgeCheck, FileText, Loader2, Lock, Sparkles, TrendingUp } from "lucide-react"
import Image from "next/image"
import { useEffect, useState, type ReactNode } from "react"
import { categoryLabel, type Assessment } from "@/lib/assessments"
import { apiFetch } from "@/lib/api-client"
import { useAuth } from "@/lib/auth"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { needsDetailedInsights } from "@/lib/report-insights"
import { useReportDetail, useReportDetailFetch } from "@/lib/report-detail"
import { buildVizDimensions, vizConfigFor } from "@/lib/report-viz"
import { saveResult, useHydrated, useResult } from "@/lib/store"
import { Checkout } from "@/components/checkout/checkout"
import { SessionGate } from "@/components/auth/session-gate"
import { MorphBlob } from "@/components/morph-blob"
import { PreferenceQuestionReview } from "@/components/results/preference-question-review"
import { formatTimingFigure, ScoreRing } from "@/components/results/score-ring"
import { DetailedDimensionCard } from "@/components/results/detailed-dimension-card"
import { ScoreSnapshotCard } from "@/components/results/score-snapshot-card"
import { TraitRadar } from "@/components/results/trait-radar"

type GateStatus = "loading" | "allowed" | "locked"

const resonanceFigures = [
  { name: "Albert Einstein", role: "Physics", src: "/assets/historical-figures/albert-einstein.jpg" },
  { name: "Leonardo da Vinci", role: "Art & science", src: "/assets/historical-figures/leonardo-da-vinci.png" },
  { name: "Isaac Newton", role: "Mathematics", src: "/assets/historical-figures/isaac-newton.jpg" },
  { name: "Napoleon Bonaparte", role: "Leadership", src: "/assets/historical-figures/napoleon-bonaparte.jpg" },
  { name: "Alexander the Great", role: "Ambition", src: "/assets/historical-figures/alexander-the-great.jpg" },
  { name: "Julius Caesar", role: "Strategy", src: "/assets/historical-figures/julius-caesar.jpg" },
  { name: "Cleopatra", role: "Influence", src: "/assets/historical-figures/cleopatra.jpg" },
  { name: "Mahatma Gandhi", role: "Conviction", src: "/assets/historical-figures/mahatma-gandhi.jpg" },
  { name: "Abraham Lincoln", role: "Resilience", src: "/assets/historical-figures/abraham-lincoln.jpg" },
  { name: "William Shakespeare", role: "Expression", src: "/assets/historical-figures/william-shakespeare.jpg" },
]

function ResonanceMarquee() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative overflow-hidden rounded-3xl bg-foreground px-4 py-8 text-background md:px-8 md:py-10" aria-labelledby="resonance-title">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-30" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-accent/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-primary/25 blur-3xl" />

      <div className="relative flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center justify-center gap-2 self-center rounded-full bg-background/10 px-3 py-1 text-xs font-medium text-background/80">
          <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
          A glimpse into your full report
        </span>
        <h2 id="resonance-title" className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">
          Find out who you resonate with.
        </h2>
        <p className="max-w-2xl text-pretty text-base leading-relaxed text-background/70 md:text-lg">
          Unlock your report to see a symbolic archetype and a historical lens chosen for the relative pattern in this attempt, not a claim of similarity.
        </p>
      </div>

      <div className="relative mt-8 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-foreground to-transparent md:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-foreground to-transparent md:w-28" />
        <motion.div
          className="flex w-max"
          animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
          transition={{ duration: 38, ease: "linear", repeat: Infinity }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 gap-4 pr-4" aria-hidden={copy === 1}>
              {resonanceFigures.map((figure) => (
                <div key={`${copy}-${figure.name}`} className="group relative w-36 shrink-0 overflow-hidden rounded-3xl bg-background/10 ring-1 ring-background/15 md:w-44">
                  <div className="relative aspect-[4/5]">
                    <Image
                      src={figure.src}
                      alt={copy === 0 ? `${figure.name}, ${figure.role} historical figure` : ""}
                      fill
                      sizes="(max-width: 768px) 9rem, 11rem"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/10 to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 px-3 pb-3">
                    <p className="truncate text-sm font-semibold">{figure.name}</p>
                    <p className="truncate text-xs text-background/70">{figure.role}</p>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function LockedReportCertificatePreview({
  assessment,
  seed,
  name,
  score,
}: {
  assessment: Assessment
  seed: number
  name: string
  score: number
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/40 p-6 md:p-8" aria-labelledby="locked-deliverables-title">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 opacity-25">
        <MorphBlob seed={seed + 31} className="size-full" />
      </div>
      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="relative flex size-9 items-center justify-center">
              <MorphBlob seed={seed + 37} className="absolute inset-0 size-9" />
              <Lock className="relative size-4" aria-hidden="true" />
            </span>
            <h2 id="locked-deliverables-title" className="text-2xl font-semibold tracking-tight md:text-3xl">Complete report & certificate</h2>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            LinkedIn-ready certificate graphics and a polished report you can revisit anytime.
          </p>
        </div>

        <div className="relative grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div aria-hidden="true" className="pointer-events-none flex select-none flex-col gap-3 opacity-55 blur-[0.5px]">
            <div className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-foreground to-primary p-5 text-primary-foreground ring-1 ring-border/70">
              <div aria-hidden="true" className="absolute -right-14 -top-16 size-56 opacity-30">
                <MorphBlob seed={seed + 41} className="size-full" />
              </div>
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.24em]">Traitence</span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-primary-foreground/70">Verified result</span>
                </div>
                <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[10px] font-medium">LinkedIn-ready</span>
              </div>
              <div className="relative">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-primary-foreground/70">Certificate of completion</p>
                <h3 className="mt-1 text-balance text-xl font-semibold leading-snug">{assessment.title}</h3>
                <p className="mt-1 text-xs text-primary-foreground/70">{categoryLabel(assessment.category)}</p>
              </div>
              <div className="relative flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-primary-foreground/70">Score</p>
                  <p className="text-3xl font-semibold tabular-nums">{score}<span className="text-base font-normal text-primary-foreground/60">/100</span></p>
                </div>
                <span className="flex size-12 items-center justify-center rounded-full border border-primary-foreground/40 bg-primary-foreground/10">
                  <BadgeCheck className="size-6" />
                </span>
              </div>
            </div>

            <div className="rounded-3xl bg-background p-4 ring-1 ring-border/70">
              <div className="flex items-center gap-2">
                <span className="size-7 rounded-full bg-muted-foreground/30" />
                <div className="flex flex-col gap-1">
                  <div className="h-2 w-20 rounded-full bg-foreground/25" />
                  <div className="h-1.5 w-14 rounded-full bg-muted-foreground/25" />
                </div>
                <span className="ml-auto text-[10px] font-medium text-muted-foreground">LinkedIn</span>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                Just completed the {assessment.title} assessment on Traitence. Verified result and shareable certificate.
              </p>
              <div className="mt-3 h-10 rounded-xl bg-gradient-to-r from-primary via-foreground to-primary" />
            </div>
          </div>

          <div aria-hidden="true" className="pointer-events-none flex select-none items-center justify-center opacity-55 blur-[0.5px]">
            <div className="relative flex aspect-[4/3] w-full max-w-lg flex-col items-center justify-center overflow-hidden rounded-3xl border border-primary/30 bg-card p-6 text-center ring-1 ring-border/70">
              <div className="absolute inset-2 rounded-2xl border border-primary/20" />
              <div className="absolute inset-4 rounded-xl border border-dashed border-border" />
              <span className="relative flex size-14 items-center justify-center rounded-full border-2 border-primary/40 bg-primary/5 text-primary">
                <span className="absolute inset-1 rounded-full border border-dashed border-primary/30" />
                <BadgeCheck className="relative size-6" />
              </span>
              <p className="relative mt-3 text-xs font-semibold uppercase tracking-[0.32em] text-muted-foreground">Traitence</p>
              <h3 className="relative mt-2 text-balance text-xl font-semibold md:text-2xl">Certificate of Completion</h3>
              <p className="relative mt-3 text-xs text-muted-foreground">Proudly presented to</p>
              <p className="relative mt-1 border-b border-border pb-1 text-lg font-medium">{name}</p>
              <p className="relative mt-3 max-w-sm text-sm leading-relaxed">for completing the {assessment.title} assessment with a verified score of {score}/100</p>
              <div className="relative mt-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                <FileText className="size-3.5" /> Verified · Shareable · Traitence
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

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
  const [regeneratedInsights, setRegeneratedInsights] = useState<any[] | null>(null)
  const [regeneratedFor, setRegeneratedFor] = useState<number | string | null>(null)
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const serverUnlocked = Boolean(detail?.result?.unlocked || detail?.result?.purchased)
  const canViewFull = serverUnlocked || Boolean(user?.subscribed)

  useEffect(() => {
    if (!hydrated || loading || detailLoading) return

    if (!result) {
      setStatus("allowed")
      return
    }

    setStatus(canViewFull ? "allowed" : "locked")
  }, [hydrated, loading, detailLoading, result, canViewFull])

  useEffect(() => {
    if (!hydrated || !user || !canViewFull || !result || !result.reportId || code === "IQ" || result.insightsRegeneratedAt || regeneratedFor === result.reportId) return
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
  }, [assessment.slug, canViewFull, code, hydrated, regeneratedFor, result, user])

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

  if (status === "allowed") return <>{children}</>

  const dims = Array.isArray(result?.dimensions) ? result.dimensions : []
  const sorted = [...dims].sort((a: any, b: any) => (b?.score ?? 0) - (a?.score ?? 0))
  const top = sorted[0]
  const bottom = sorted[sorted.length - 1]
  const isCognitive = !!result?.correct
  const isIQ = !!result?.iq
  const ringValue = isIQ
    ? Math.round(Number(result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0))
    : isCognitive
    ? Math.round(Number(result.overall ?? 0))
    : Math.round(Number(top?.score ?? 0))
  const ringMax = 100
  const ringLabel = isIQ
    ? "Your score / 100"
    : isCognitive
    ? `${result.correct.right} of ${result.correct.total} you got right`
    : top?.label ?? "Overall"
  const timingFigure = formatTimingFigure(
    result?.report?.timing?.total_seconds ?? result?.iq?.timing?.total_response_time_seconds,
  )
  const baseSummary = isIQ
    ? `Your score: ${Number(result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0).toFixed(1)}/100. You answered ${result.iq?.overall?.answered ?? 0} of ${result.iq?.overall?.total_questions ?? 0} questions — ${result.iq?.overall?.correct ?? 0} you got right, ${result.iq?.overall?.answered_but_not_correct ?? 0} to learn from, and ${result.iq?.overall?.unanswered ?? 0} skipped. A bright spot: ${(result.iq?.strengths?.[0]?.label || top?.label || "—")}. Room to grow: ${(result.iq?.areas_for_improvement?.[0]?.label || bottom?.label || "—")}.`
    : isCognitive
    ? `You got ${result.correct?.right} of ${result.correct?.total} questions right. Your brightest area was ${top?.label?.toLowerCase?.() ?? "—"} (${top?.score ?? 0}), and ${bottom?.label?.toLowerCase?.() ?? "—"} (${bottom?.score ?? 0}) is a lovely area to keep practicing.`
    : `Your profile is led by ${top?.label?.toLowerCase?.() ?? "—"} (${top?.score ?? 0})${sorted[1] ? `, with ${sorted[1].label.toLowerCase()} (${sorted[1].score}) close behind` : ""}. ${bottom?.label ?? ""} (${bottom?.score ?? 0}) is your quietest dimension.`
  const friendNote = typeof result?.report?.friend_note === "string" ? result.report.friend_note.trim() : ""
  const summary =
    friendNote || (typeof result?.report?.summary === "string" && result.report.summary) || baseSummary
  const completedAt =
    typeof result?.completedAt === "number"
      ? new Date(result.completedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
      : null
  const viz = vizConfigFor(code)
  const recipientName =
    (typeof result?.recipientName === "string" && result.recipientName.trim()) ||
    (typeof user?.name === "string" && user.name.trim()) ||
    "Traitence Member"
  const actualScore = Math.round(
    Number(
      isIQ
        ? (result?.iq?.traitence_iq?.score ?? result?.iq?.overall?.weighted_cognitive_score ?? result?.overall ?? 0)
        : (result?.overall ?? 0),
    ),
  )
  const reportDims = result?.report?.dimensions ?? []
  const vizDims = buildVizDimensions(dims, reportDims, result?.report?.parameters ?? [], code)
  const radarData = vizDims.map((dim) => ({ label: dim.label, score: dim.score }))
  const sortedVizDims = [...vizDims].sort((a, b) => b.score - a.score)


  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-6 pb-28 md:gap-10 md:pt-8 md:pb-32">
      {!isIQ ? (
        <ScoreSnapshotCard
          score={Number(result?.overall ?? 0)}
          accent={viz.accent}
          isCognitive={isCognitive}
          rightCount={result?.correct?.right ?? 0}
          totalCount={result?.correct?.total ?? 0}
          topLabel={sortedVizDims[0]?.label}
          bottomLabel={sortedVizDims[sortedVizDims.length - 1]?.label}
        />
      ) : null}

      <section className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-12" aria-labelledby="locked-report-title">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-96 opacity-50">
          <MorphBlob seed={assessment.seed + 3} className="size-full" />
        </div>
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-2xl flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {categoryLabel(assessment.category)}{completedAt ? ` · Completed ${completedAt}` : ""}
            </p>
            <h1 id="locked-report-title" className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
              Your {assessment.title} report
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{summary}</p>
          </div>
          <div className="flex justify-center">
            <ScoreRing
              value={ringValue}
              label={ringLabel}
              max={ringMax}
              displayValue={timingFigure}
              displayLabel={timingFigure ? "time taken" : undefined}
            />
          </div>
        </div>
      </section>

      <ResonanceMarquee />

      {radarData.length >= 3 ? (
        <section className="flex flex-col gap-2 rounded-3xl bg-card p-6" aria-labelledby="locked-dimension-map-title">
          <h2 id="locked-dimension-map-title" className="text-xl font-semibold tracking-tight">Dimension map</h2>
          <p className="text-sm text-muted-foreground">Each axis runs from 0 at the centre to 100 at the edge.</p>
          <div className="relative overflow-hidden rounded-2xl">
            <TraitRadar data={radarData} accent={viz.accent} soft={viz.soft} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 backdrop-blur-[6px]"
              style={{
                maskImage: "linear-gradient(to bottom, transparent 30%, black 88%)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent 30%, black 88%)",
              }}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-card to-transparent" />
          </div>
        </section>
      ) : null}

      {sortedVizDims.length ? (
        <section aria-labelledby="locked-detail-title" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 id="locked-detail-title" className="text-3xl font-semibold tracking-tight">Detailed report</h2>
            <p className="max-w-2xl leading-relaxed text-muted-foreground">
              What each score suggests about how you tend to operate, possible blind spots, and practical steps to develop or manage it.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-3xl">
            <DetailedDimensionCard d={sortedVizDims[0]} reportDims={reportDims} seed={assessment.seed} index={0} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 backdrop-blur-[6px]"
              style={{
                maskImage: "linear-gradient(to bottom, transparent 20%, black 80%)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent 20%, black 80%)",
              }}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent" />
          </div>
        </section>
      ) : null}

      <LockedReportCertificatePreview assessment={assessment} seed={assessment.seed} name={recipientName} score={actualScore} />

      <PreferenceQuestionReview
        insights={
          (regeneratedFor === result?.reportId ? regeneratedInsights : null) ??
          result?.question_insights ??
          result?.report?.question_insights ??
          []
        }
        questions={result?.questions ?? []}
        answers={result?.answers ?? {}}
        previewCount={5}
        isIQ={isIQ}
      />

      <section className="overflow-hidden rounded-3xl bg-foreground p-6 text-background md:p-10">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-accent">More than a score</span>
            <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
              This is not just about knowing yourself.
            </h2>
            <p className="max-w-2xl text-pretty leading-relaxed text-background/70">
              It&apos;s about proving your ability with evidence — scores, breakdowns and insights you can actually show on your résumé or LinkedIn profile. Backed by research, explained in plain language.
            </p>
          </div>
          <div className="flex gap-3">
            <span className="flex items-center gap-2 rounded-full border border-background/20 px-4 py-2 text-sm">
              <FileText className="size-4 text-accent" aria-hidden="true" /> Résumé-ready
            </span>
            <span className="flex items-center gap-2 rounded-full border border-background/20 px-4 py-2 text-sm">
              <TrendingUp className="size-4 text-accent" aria-hidden="true" /> LinkedIn-ready
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col items-center gap-2 px-1 text-center">
        <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">Unlock your full report</h2>
        <p className="max-w-xl px-4 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Pay here to unlock the complete report, detailed breakdowns, practical insights, and guidance you can use right away.
        </p>
      </div>

      <div id="unlock-report" className="rounded-3xl border border-border/70 bg-card/40 p-4 md:p-6">
        <SessionGate allowSignup containerClassName="max-w-xl">
          <Checkout assessment={assessment} embedded onUnlocked={() => setStatus("allowed")} />
        </SessionGate>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-5" data-print-hide>
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event("traitence:select-plus-plan"))
            requestAnimationFrame(() => {
              document.getElementById("traitence-plus-plan")?.scrollIntoView({ behavior: "smooth", block: "center" })
            })
          }}
          className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/10 transition-transform hover:scale-[1.02] hover:bg-neutral-800 active:scale-[0.99]"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Unlock complete report for free
        </button>
      </div>
    </div>
  )
}
