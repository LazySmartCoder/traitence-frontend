"use client"

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { Download, Loader2, Sparkles, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { toPng } from "html-to-image"

import { aiCommandHref } from "@/lib/ai-command"
import { categoryLabel, type Assessment } from "@/lib/assessments"
import { apiFetch } from "@/lib/api-client"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { useReportDetail } from "@/lib/report-detail"
import {
  buildHeatCells,
  buildResponseBuckets,
  buildVizDimensions,
  vizConfigFor,
  type HistoryPoint,
  type VizDimension,
} from "@/lib/report-viz"
import { saveResult, useHydrated, useResult, useResultHistory } from "@/lib/store"
import { clearAssessmentProgress, prepareAssessmentQuestions } from "@/lib/prepare-assessment"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"
import { formatTimingFigure, ScoreRing } from "./score-ring"
import { TraitRadar } from "./trait-radar"
import { IQResultsDashboard, IQScaleHero } from "./iq-results-dashboard"
import { PreferenceQuestionReview } from "./preference-question-review"
import { HorizontalBars } from "./charts/horizontal-bars"
import { AnswerCoverage } from "./charts/answer-coverage"
import { TraitSpectrum } from "./charts/trait-spectrum"
import { ProgressChart } from "./charts/progress-chart"
import { DetailedDimensionCard } from "./detailed-dimension-card"
import { IdentitySection } from "./identity-section"
import { ScoreSnapshotCard } from "./score-snapshot-card"
import { ReportCertificate } from "@/components/certificate/report-certificate"
import { ResponseDistribution } from "./charts/response-distribution"
import { QuestionHeatmap } from "./charts/question-heatmap"
import { AnswerRhythm } from "./charts/answer-rhythm"
import { StrengthGapChart } from "./charts/strength-gap"
import { EnhancedInsights } from "./enhanced-insights"
import { NextAssessmentCard } from "./next-assessment-card"

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.08, type: "spring" as const, stiffness: 160, damping: 22 } }),
}

const IQ_FALLBACK_ARCHETYPES: Record<string, { name: string; image_query: string }> = {
  numerical_reasoning: { name: "The Numerist", image_query: "Mathematics" },
  logical_reasoning: { name: "The Logician", image_query: "Logic" },
  abstract_reasoning: { name: "The Pattern Weaver", image_query: "Pattern" },
  verbal_reasoning: { name: "The Wordsmith", image_query: "Language" },
  memory_recall: { name: "The Memory Architect", image_query: "Memory" },
}

const IQ_FALLBACK_FIGURES: Record<string, { name: string; role: string }> = {
  numerical_reasoning: { name: "Srinivasa Ramanujan", role: "Mathematics" },
  logical_reasoning: { name: "Alan Turing", role: "Logic & computing" },
  abstract_reasoning: { name: "Leonardo da Vinci", role: "Art & invention" },
  verbal_reasoning: { name: "Jane Austen", role: "Literature" },
  memory_recall: { name: "Hermann Ebbinghaus", role: "Memory research" },
}

function rawAnswerSnippet(result: any, limit = 2): string {
  const answerMap = result?.answers ?? {}
  const questions = Array.isArray(result?.questions) ? result.questions : []
  const snippets: string[] = []
  for (const q of questions) {
    const number = String(q?.number)
    if (!(number in answerMap)) continue
    const selected = answerMap[number]
    let text = typeof selected === "string" ? selected : String(selected ?? "")
    const options = q?.options
    if (Array.isArray(options)) {
      const idx = Number(selected)
      if (Number.isInteger(idx) && options[idx]) {
        const opt = options[idx]
        text = typeof opt === "string" ? opt : opt?.text ?? opt?.label ?? text
      } else {
        const match = options.find((o: any) => String(o?.value ?? o?.id ?? o) === String(selected))
        if (match) text = typeof match === "string" ? match : match?.text ?? match?.label ?? text
      }
    }
    const clean = text.replace(/\s+/g, " ").trim()
    if (clean) snippets.push(clean.slice(0, 90))
    if (snippets.length >= limit) break
  }
  return [...new Set(snippets)].join(", ")
}

function friendNoteFallback(title: string, lead?: string, quiet?: string): string {
  const leadText = lead?.trim().toLowerCase() || ""
  const quietText = quiet?.trim().toLowerCase() || ""
  const leadSentence = leadText ? leadText.charAt(0).toUpperCase() + leadText.slice(1) : ""
  return leadText && quietText && leadText !== quietText
    ? `Okay, real talk: you brought actual main-character energy to ${title}. ${leadSentence} was glowing, and even the low-key bits, like ${quietText}, had their own little groove. Nothing here says you're bad at anything — it just says you're a whole person with a very you way of showing up. I'm genuinely rooting for you. Keep that spark and go be great.`
    : `Okay, real talk: you showed up for ${title} and made it your own. That alone is a vibe I respect. You answered honestly, kept your cool, and didn't try to perform for the page — and that's the kind of energy I'd keep. You've got this, genuinely.`
}

function ScoreReveal({
  isIQ,
  value,
  accent,
  onDone,
}: {
  isIQ: boolean
  value: number
  accent: string
  onDone: () => void
}) {
  const reduce = useReducedMotion()
  const mv = useMotionValue(0)
  const rounded = useTransform(mv, (v) => Math.round(v))
  useEffect(() => {
    const c = animate(mv, value, { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.35 })
    const t = setTimeout(onDone, 3000)
    return () => {
      c.stop()
      clearTimeout(t)
    }
  }, [mv, onDone, value])
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-background px-6"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-label={isIQ ? `Your IQ result ${Math.round(value)}` : `Your score ${Math.round(value)} out of 100`}
      role="status"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute left-1/2 top-1/2 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl md:size-[40rem]"
          style={{ background: accent }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: reduce ? 0.12 : 0.18, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </div>
      <div className="relative flex flex-col items-center text-center">
        <motion.p
          className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {isIQ ? "Your IQ by Traitence" : "Your score"}
        </motion.p>
        <div className="mt-5 flex items-baseline gap-2">
          <motion.span className="text-8xl font-semibold tabular-nums tracking-tight md:text-9xl" style={{ color: isIQ ? undefined : accent }}>
            {rounded}
          </motion.span>
          {!isIQ ? <span className="text-xl text-muted-foreground/70 md:text-2xl">/ 100</span> : null}
        </div>
        <motion.p
          className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          {isIQ ? "A snapshot of this attempt." : "A snapshot of this attempt across measured dimensions."}
        </motion.p>
      </div>
    </motion.div>
  )
}

export function ResultsView({ assessment }: { assessment: Assessment }) {
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const router = useRouter()
  const hydrated = useHydrated()
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [certDownloading, setCertDownloading] = useState(false)
  const [certError, setCertError] = useState<string | null>(null)
  const certificateRef = useRef<HTMLElement>(null)
  const storedResult = useResult(assessment.slug) as any
  const detail = useReportDetail()
  const result = detail ? detail.result : storedResult
  const aiReport = result?.report ?? null
  const localHistory = useResultHistory(assessment.slug) ?? []
  const [serverHistory, setServerHistory] = useState<HistoryPoint[] | null>(null)
  const [revealDone, setRevealDone] = useState(false)

  useEffect(() => {
    let active = true
    apiFetch(`/assessments/reports/${code}/history/`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json || !Array.isArray(json.history)) return
        const points: HistoryPoint[] = json.history
          .filter((item: any) => item && typeof item.completed_at === "string")
          .map((item: any) => ({
            completedAt: new Date(item.completed_at).getTime(),
            overall: typeof item.overall_score === "number" ? item.overall_score : 0,
            dimensions: item.domains ?? {},
          }))
        setServerHistory(points)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [code])

  const handleGetCertificate = async () => {
    const node = certificateRef.current
    if (!node) {
      setCertError("Certificate is not ready yet. Please try again shortly.")
      return
    }
    setCertError(null)
    setCertDownloading(true)
    try {
      await document.fonts.ready
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 4,
        backgroundColor: "#ffffff",
        width: node.offsetWidth,
        height: node.offsetHeight,
        style: { transform: "none", margin: "0" },
      })
      const reportUid = String(result?.reportUid || "").trim()
      const reportId = result?.reportId
      const link = document.createElement("a")
      link.href = dataUrl
      link.download = `Traitence-Certificate-${code}-${reportUid || reportId || "result"}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      setCertError(err instanceof Error && err.message ? err.message : "Could not download the certificate.")
    } finally {
      setCertDownloading(false)
    }
  }

  const rawArchetype = aiReport?.archetype ?? result?.archetype ?? null
  const rawHistorical = aiReport?.historical_figure ?? result?.historical_figure ?? null
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [ratingSaved, setRatingSaved] = useState(false)
  const [ratingSaving, setRatingSaving] = useState(false)
  const [ratingModalOpen, setRatingModalOpen] = useState(false)

  useEffect(() => {
    if (!result?.reportId) return
    const saved = localStorage.getItem(`traitence_rating_${result.reportId}`)
    if (saved) {
      const value = Number(saved)
      if (value >= 1 && value <= 5) {
        setRating(value)
        setRatingSaved(true)
      }
    }
  }, [result?.reportId])

  useEffect(() => {
    if (!result?.reportId || ratingSaved) return
    const key = `traitence_rating_${result.reportId}`
    if (localStorage.getItem(key)) return
    const t = setTimeout(() => setRatingModalOpen(true), 5000)
    return () => clearTimeout(t)
  }, [result?.reportId, ratingSaved])

  const startFreshAssessment = async () => {
    if (starting) return
    setStartError(null)
    setStarting(true)
    const takeHref = `/assessments/${code}/take`
    try {
      void Promise.resolve(router.prefetch(takeHref)).catch(() => {})
    } catch {}
    try {
      await prepareAssessmentQuestions(assessment.slug)
      clearAssessmentProgress(assessment.slug)
      router.push(takeHref)
    } catch {
      setStarting(false)
      setStartError("Could not prepare the assessment. Please check your connection and try again.")
    }
  }

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />

  if (!result) {
    return (
      <section className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5 pt-8 pb-24 text-center md:pt-10">
        <MorphBlob seed={assessment.seed} className="size-32" />
        <h1 className="text-balance text-3xl font-semibold tracking-tight">No report yet</h1>
        <p className="leading-relaxed text-muted-foreground">Complete the {assessment.title} assessment to generate your personal report.</p>
        <button type="button" onClick={startFreshAssessment} disabled={starting} aria-busy={starting} className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 font-medium text-background disabled:opacity-70">
          {starting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Preparing assessment…
            </>
          ) : (
            "Begin assessment"
          )}
        </button>
        {startError ? <p className="text-xs text-destructive" role="alert">{startError}</p> : null}
      </section>
    )
  }

  const viz = vizConfigFor(code)
  const moduleResult = result.moduleResult ?? null
  const perQuestion = Array.isArray(moduleResult?.per_question) ? moduleResult.per_question : []
  const reportDims = aiReport?.dimensions ?? []
  const parameters = aiReport?.parameters ?? []
  const vizDims: VizDimension[] = buildVizDimensions(result.dimensions || [], reportDims, parameters, code)
  const sorted = [...vizDims].sort((a, b) => b.score - a.score)
  const top = sorted[0]
  const bottom = sorted[sorted.length - 1]
  const bipolarItems = vizDims.filter((dim) => dim.bipolar && (dim.poles.low || dim.poles.high))
  const buckets = buildResponseBuckets(perQuestion, vizDims)
  const heatCells = buildHeatCells(perQuestion)
  const hasResponses = perQuestion.length > 0
  const objectiveCharts = !!result.correct

  const localPoints: HistoryPoint[] = localHistory.map((snapshot) => ({
    completedAt: snapshot.completedAt,
    overall: snapshot.overall,
    dimensions: Object.fromEntries(snapshot.dimensions.map((dim) => [dim.key, dim.score])),
  }))
  const historyPoints = (serverHistory && serverHistory.length >= 2 ? serverHistory : localPoints)
    .filter((point) => Number.isFinite(point.completedAt))
    .sort((a, b) => a.completedAt - b.completedAt)
  const historyReady = historyPoints.length >= 2
  const previousPoint = historyReady ? historyPoints[historyPoints.length - 2] : null
  const historyLabels = Object.fromEntries(vizDims.map((dim) => [dim.key, dim.label]))

  const isCognitive = !!result.correct
  const isIQ = assessment.slug === "logical-reasoning" && !!result.iq
  const weightedScore = Number(result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0)
  const ringValue = isIQ ? weightedScore : isCognitive ? result.overall : (top?.score ?? 0)
  const ringMax = 100
  const ringLabel = isIQ ? "Your score / 100" : isCognitive ? `${result.correct?.right} of ${result.correct?.total} you got right` : (top?.label ?? "Overall")
  const timingFigure = formatTimingFigure(
    aiReport?.timing?.total_seconds ??
      moduleResult?.timing?.total_seconds ??
      result.iq?.timing?.total_response_time_seconds,
  )

  const aiFriendNote = typeof aiReport?.friend_note === "string" ? aiReport.friend_note.trim() : ""
  const summary = aiFriendNote || (isIQ ? friendNoteFallback(assessment.title, top?.label, bottom?.label) : "")
  const shortDescription = (aiReport?.short_description as string | undefined) || ""

  const completionMeta = result.iq?.overall ?? moduleResult?.overall ?? null
  const questionList = Array.isArray(result.questions) ? result.questions : []
  const completionTotal = Number(
    completionMeta?.total_questions ??
      (questionList.length ? questionList.length : perQuestion.length),
  )
  const completionUnanswered = (() => {
    if (completionMeta?.unanswered != null) return Number(completionMeta.unanswered)
    if (questionList.length) {
      const answersMap = result.answers ?? {}
      return questionList.filter((item: any) => {
        const v = answersMap[item?.number] ?? answersMap[String(item?.number)]
        return v == null || String(v).trim() === ""
      }).length
    }
    if (perQuestion.length) return perQuestion.filter((item: any) => item?.user_answer == null || String(item.user_answer).trim() === "").length
    return 0
  })()

  const fallbackKey = top?.key && IQ_FALLBACK_ARCHETYPES[top.key] ? top.key : "logical_reasoning"
  const fallbackArchetype = IQ_FALLBACK_ARCHETYPES[fallbackKey]
  const fallbackFigure = IQ_FALLBACK_FIGURES[fallbackKey]
  const leadLabel = top?.label?.toLowerCase() ?? "reasoning"
  const quietLabel = bottom?.label?.toLowerCase() ?? "your other areas"
  const rawDigest = rawAnswerSnippet(result)
  const archetype = rawArchetype?.name ? rawArchetype : {
    name: fallbackArchetype.name,
    image_query: fallbackArchetype.image_query,
    theme: "Architecture of thought",
    tagline: "A mirror for this attempt, not a label",
    resonance: `${fallbackArchetype.name} is a symbolic lens for this attempt's response pattern${rawDigest ? `, including answers like ${rawDigest}` : ""}. ${leadLabel.charAt(0).toUpperCase() + leadLabel.slice(1)} featured more strongly here (${Math.round(top?.score ?? 0)}), while ${quietLabel} sat lower. It is a reflection prompt, not a fixed label.`,
    disclaimer: "A symbolic lens chosen for this attempt's relative pattern; not a validated personality type, IQ category or claim of similarity.",
  }
  const historical = rawHistorical?.name ? rawHistorical : {
    name: fallbackFigure.name,
    role: fallbackFigure.role,
    resonance: `${fallbackFigure.name} is used here as a historical reflection lens for this attempt's relative pattern${rawDigest ? `, including answers like ${rawDigest}` : ""}. ${leadLabel.charAt(0).toUpperCase() + leadLabel.slice(1)} was the strongest dimension here. This is a symbolic comparison of patterns only, not a claim of shared abilities, achievements or personality.`,
    disclaimer: "Historical illustration only; not evidence of shared abilities, achievements, personality, diagnosis or endorsement.",
  }

  const radarData = vizDims.map((dim) => ({
    label: dim.label,
    score: dim.score,
    previous: previousPoint ? previousPoint.dimensions[dim.key] ?? null : null,
  }))

  const emphasis = viz.emphasis === "spectrum" && !bipolarItems.length ? "bars" : viz.emphasis

  async function submitRating(value: number) {
    if (!result?.reportId || ratingSaving || ratingSaved) return
    setRating(value)
    setRatingSaving(true)
    try {
      const res = await apiFetch(`/assessments/reports/${result.reportId}/rate/`, {
        method: "POST",
        body: JSON.stringify({ module_id: code, rating: value }),
      })
      if (!res.ok) throw new Error("rating failed")
      localStorage.setItem(`traitence_rating_${result.reportId}`, String(value))
      setRatingSaved(true)
      setRatingModalOpen(false)
    } catch {
      setRating(0)
    } finally {
      setRatingSaving(false)
    }
  }

  const ratingStars = (size: "lg" | "xl") => (
    <div className="flex items-center justify-center gap-2" role="radiogroup" aria-label="Rate this report">
      {[1, 2, 3, 4, 5].map((value) => {
        const active = value <= (hoverRating || rating)
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            disabled={ratingSaved || ratingSaving || !result?.reportId}
            onMouseEnter={() => setHoverRating(value)}
            onMouseLeave={() => setHoverRating(0)}
            onFocus={() => setHoverRating(value)}
            onBlur={() => setHoverRating(0)}
            onClick={() => void submitRating(value)}
            className="rounded-full p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-default disabled:hover:scale-100"
          >
            <Star
              className={cn(
                "transition-colors",
                size === "xl" ? "size-10 md:size-12" : "size-9 md:size-10",
                active ? "fill-amber-400 text-amber-400" : "fill-transparent text-muted-foreground/35",
              )}
              aria-hidden="true"
            />
          </button>
        )
      })}
    </div>
  )

  const radarCard = (
    <div className="viz-card flex flex-col gap-2 rounded-3xl bg-card p-6">
      <h3 className="text-xl font-semibold tracking-tight">Dimension map</h3>
      <p className="text-sm text-muted-foreground">
        Each axis runs from 0 at the centre to 100 at the edge.
        {previousPoint ? " The dashed line is your previous attempt." : ""}
      </p>
      <TraitRadar data={radarData} accent={viz.accent} soft={viz.soft} />
    </div>
  )

  const barsCard = (
    <div className="viz-card flex flex-col gap-2 rounded-3xl bg-card p-6">
      <h3 className="text-xl font-semibold tracking-tight">Score profile</h3>
      <p className="text-sm text-muted-foreground">Sorted from highest to lowest.</p>
      <div className="mt-3">
        <HorizontalBars data={vizDims} accent={viz.accent} />
      </div>
    </div>
  )

  const spectrumCard = (
    <div className="viz-card flex flex-col gap-2 rounded-3xl bg-card p-6">
      <h3 className="text-xl font-semibold tracking-tight">Trait spectrums</h3>
      <p className="text-sm text-muted-foreground">
        Shown only where both ends of a dimension are meaningful. The marker is your score.
      </p>
      <div className="mt-3">
        <TraitSpectrum items={bipolarItems} accent={viz.accent} />
      </div>
    </div>
  )

  const identitySection = <IdentitySection archetype={archetype} historical={historical} seed={assessment.seed} accent={viz.accent} soft={viz.soft} />

  const revealValue = isIQ
    ? Number(result.iq?.traitence_iq?.score ?? result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0)
    : Math.max(0, Math.min(100, Number(result.overall ?? 0)))

  return (
    <div
      className="mx-auto flex max-w-6xl flex-col gap-10 px-5 pt-6 pb-28 md:gap-14 md:pt-8 md:pb-32"
      style={{ "--module-accent": viz.accent, "--module-soft": viz.soft } as CSSProperties}
    >
      <AnimatePresence>
        {!revealDone ? <ScoreReveal isIQ={isIQ} value={revealValue} accent={viz.accent} onDone={() => setRevealDone(true)} /> : null}
      </AnimatePresence>
      {isIQ ? <IQScaleHero iq={result.iq} /> : null}

      {!isIQ ? (
        <ScoreSnapshotCard
          score={Number(result.overall ?? 0)}
          accent={viz.accent}
          isCognitive={isCognitive}
          rightCount={result.correct?.right ?? 0}
          totalCount={result.correct?.total ?? 0}
          topLabel={top?.label}
          bottomLabel={bottom?.label}
        />
      ) : null}

      <motion.section initial="hidden" animate="show" className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-12" aria-labelledby="report-title">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-96 opacity-50">
          <MorphBlob seed={assessment.seed + 3} className="size-full" />
        </div>
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-2xl flex-col gap-4">
            <motion.p variants={rise} custom={0} className="text-sm text-muted-foreground">
              {categoryLabel(assessment.category)} {"\u00B7"} Completed {new Date(result.completedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </motion.p>
            <motion.h1 variants={rise} custom={1} id="report-title" className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">Your {assessment.title} report</motion.h1>
            {summary ? (
              <motion.p variants={rise} custom={2} className="text-pretty text-lg leading-relaxed text-muted-foreground">{summary}</motion.p>
            ) : null}
            {completionUnanswered > 0 ? (
              <motion.p variants={rise} custom={3} className="text-pretty text-sm font-medium leading-relaxed text-muted-foreground">
                You skipped {completionUnanswered} of {completionTotal > 0 ? completionTotal : completionUnanswered} {completionUnanswered === 1 ? "question" : "questions"} (left unanswered); skipped questions didn&apos;t add points.
              </motion.p>
            ) : null}
          </div>
          <motion.div variants={rise} custom={3} className="flex justify-center">
            <ScoreRing
              value={ringValue}
              label={ringLabel}
              max={ringMax}
              displayValue={timingFigure}
              displayLabel={timingFigure ? "time taken" : undefined}
            />
          </motion.div>
        </div>
      </motion.section>

      {!isIQ ? identitySection : null}

      {!isIQ && shortDescription ? (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-card p-6 md:p-8"
          aria-labelledby="snapshot-title"
        >
          <h2 id="snapshot-title" className="text-2xl font-semibold tracking-tight">Profile snapshot</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-pretty leading-relaxed text-muted-foreground">
            {shortDescription
              .split(/\n+/)
              .map((line) => line.replace(/^[\s\-*•\d.]+/, "").trim())
              .filter(Boolean)
              .map((line, i) => (
                <li key={i}>{line}</li>
              ))}
          </ul>
        </motion.section>
      ) : null}

      {isIQ ? (
        <IQResultsDashboard assessment={assessment} iq={result.iq} interpretation={aiReport?.interpretation} snapshot={shortDescription} identitySection={identitySection} />
      ) : (
        <>
          <section aria-labelledby="visual-title" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 id="visual-title" className="text-3xl font-semibold tracking-tight">Your data, visualised</h2>
              <p className="max-w-2xl leading-relaxed text-muted-foreground">
                Charts use only your calculated scores and the responses you submitted. No percentile, standardized
                rank or clinical threshold is implied.
              </p>
            </div>

            {emphasis === "spectrum" ? (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="lg:col-span-3">{spectrumCard}</div>
                <div className="lg:col-span-2">{radarCard}</div>
              </div>
            ) : emphasis === "bars" ? (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="lg:col-span-3">{barsCard}</div>
                <div className="lg:col-span-2">{radarCard}</div>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="lg:col-span-3">{radarCard}</div>
                <div className="lg:col-span-2">{barsCard}</div>
              </div>
            )}

            {emphasis !== "spectrum" && bipolarItems.length ? spectrumCard : null}

            {vizDims.length > 1 ? (
              <div className="viz-card flex flex-col gap-4 rounded-3xl bg-card p-6">
                <h3 className="text-xl font-semibold tracking-tight">Strengths &amp; development gaps</h3>
                <StrengthGapChart dimensions={vizDims} accent={viz.accent} soft={viz.soft} />
              </div>
            ) : null}

            {hasResponses ? (
              <div className="viz-card flex flex-col gap-4 rounded-3xl bg-card p-6">
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-xl font-semibold tracking-tight">Your show-up map</h3>
                  <p className="text-sm text-muted-foreground">
                    Like an attendance sheet for your attempt: it only counts how many questions you answered in each area. It is not about what you picked — a blank just means you skipped, never that you got something wrong.
                  </p>
                </div>
                <AnswerCoverage buckets={buckets} accent={viz.accent} soft={viz.soft} />
              </div>
            ) : null}

            {hasResponses ? (
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="viz-card flex flex-col gap-4 rounded-3xl bg-card p-6">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-xl font-semibold tracking-tight">Response distribution</h3>
                    <p className="text-sm text-muted-foreground">
                      How your picks leaned in each dimension, from low-key to all-in.
                    </p>
                  </div>
                  <ResponseDistribution buckets={buckets} accent={viz.accent} soft={viz.soft} objective={objectiveCharts} />
                </div>
                <div className="viz-card flex flex-col gap-4 rounded-3xl bg-card p-6">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-xl font-semibold tracking-tight">Answer rhythm</h3>
                    <p className="text-sm text-muted-foreground">
                      Your response pattern question by question, with domain-level leanings below.
                    </p>
                  </div>
                  <AnswerRhythm cells={heatCells} buckets={buckets} accent={viz.accent} soft={viz.soft} objective={objectiveCharts} />
                </div>
              </div>
            ) : null}

            {hasResponses ? (
              <div className="viz-card flex flex-col gap-4 rounded-3xl bg-card p-6">
                <h3 className="text-xl font-semibold tracking-tight">Question heatmap</h3>
                <QuestionHeatmap cells={heatCells} accent={viz.accent} />
              </div>
            ) : null}

            {historyReady ? (
              <div className="viz-card flex flex-col gap-3 rounded-3xl bg-card p-6">
                <h3 className="text-xl font-semibold tracking-tight">Progress over attempts</h3>
                <p className="text-sm text-muted-foreground">Your overall score across {historyPoints.length} attempts of this assessment.</p>
                <ProgressChart history={historyPoints} labels={historyLabels} accent={viz.accent} />
              </div>
            ) : null}
          </section>

          <section aria-labelledby="detail-title" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 id="detail-title" className="text-3xl font-semibold tracking-tight">Detailed report</h2>
              <p className="max-w-2xl leading-relaxed text-muted-foreground">What each score suggests about how you tend to operate, possible blind spots, and practical steps to develop or manage it.</p>
            </div>
            <div className="flex flex-col gap-5">
              {sorted.map((d, i) => (
                <DetailedDimensionCard key={d.key} d={d} reportDims={reportDims} seed={assessment.seed} index={i} />
              ))}
            </div>
          </section>

          {aiReport?.insights?.length ? (
            <section aria-labelledby="patterns-title" className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h2 id="patterns-title" className="text-3xl font-semibold tracking-tight">Key patterns</h2>
                <p className="max-w-2xl leading-relaxed text-muted-foreground">
                  How your dimensions interact, and what that might mean in everyday life.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {aiReport.insights.map((insight: any, i: number) => (
                  <motion.article
                    key={insight.key || i}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (i % 2) * 0.08, type: "spring", stiffness: 140, damping: 20 }}
                    className="flex flex-col gap-3 rounded-3xl bg-card p-6"
                  >
                    <div className="flex items-center gap-3">
                      <span className="relative flex size-9 items-center justify-center">
                        <MorphBlob seed={assessment.seed + i * 11} duration={6 + i} className="absolute inset-0 size-9" />
                      </span>
                      <h3 className="text-lg font-semibold">{insight.title}</h3>
                    </div>
                    <p className="text-pretty leading-relaxed text-muted-foreground">{insight.insight}</p>
                    {insight.action && (
                      <div className="mt-auto rounded-2xl bg-background p-4 text-sm leading-relaxed">
                        <span className="font-medium">Try next: </span>{insight.action}
                      </div>
                    )}
                  </motion.article>
                ))}
              </div>
            </section>
          ) : null}

          <EnhancedInsights
            insights={aiReport?.enhanced_insights ?? result?.enhanced_insights}
            accent={viz.accent}
            soft={viz.soft}
          />

          <NextAssessmentCard
            moduleCode={code}
            moduleName={assessment.title}
            suggestion={aiReport?.next_assessment ?? result?.next_assessment}
            topLabel={top?.label}
            lowLabel={bottom?.label}
            accent={viz.accent}
            soft={viz.soft}
          />

          <PreferenceQuestionReview
            insights={result?.question_insights ?? aiReport?.question_insights ?? []}
            questions={result.questions ?? []}
            answers={result.answers ?? {}}
          />
        </>
      )}

      <ReportCertificate assessment={assessment} result={result} cardRef={certificateRef} />

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-5" data-print-hide>
        <button
          type="button"
          onClick={() =>
            router.push(
              aiCommandHref(
                `Assessment ID: ${code}${result?.reportId ? ` (Report ID: ${result.reportId})` : ""}. Give me a short, blunt summary of my "${assessment.title}" result: the real strengths, the weaknesses I should stop excusing, and the one thing to fix first.`,
              ),
            )
          }
          className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/10 transition-transform hover:scale-[1.02] hover:bg-neutral-800 active:scale-[0.99]"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Summarize with TraitenceAI
        </button>
      </div>

      <div className="flex flex-col items-center gap-2.5" data-print-hide>
        <button
          type="button"
          onClick={handleGetCertificate}
          disabled={certDownloading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-8 py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-70"
        >
          {certDownloading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          {certDownloading ? "Preparing certificate…" : "Get certificate"}
        </button>
        {certError ? <p className="text-xs font-medium text-red-600">{certError}</p> : null}
      </div>

      <section className="flex flex-col items-center gap-4 rounded-3xl bg-card p-6 text-center md:p-8" data-print-hide aria-labelledby="rate-title">
        <h2 id="rate-title" className="text-2xl font-semibold tracking-tight">
          {ratingSaved ? "Thanks for rating" : "Rate your experience"}
        </h2>
        {ratingStars("lg")}
        {ratingSaved ? <p className="text-sm text-muted-foreground">Your rating was saved.</p> : null}
      </section>

      {ratingModalOpen && !ratingSaved ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5" role="dialog" aria-modal="true" aria-labelledby="rating-modal-title">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative w-full max-w-md rounded-3xl bg-card p-7 text-center shadow-xl"
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setRatingModalOpen(false)}
              className="absolute right-4 top-4 rounded-full px-2 py-1 text-sm text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Quick feedback</p>
            <h2 id="rating-modal-title" className="mt-2 text-2xl font-semibold tracking-tight">How was this report?</h2>
            <div className="mt-6">{ratingStars("xl")}</div>
          </motion.div>
        </div>
      ) : null}
    </div>
  )
}

