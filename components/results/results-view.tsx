"use client"

import { motion } from "motion/react"
import { ArrowRight, Lightbulb, Printer, RotateCcw, Star } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, type CSSProperties } from "react"

function ArtImage({ src, alt, seed, className }: { src?: string | null; alt: string; seed: number; className?: string }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])
  if (!src || broken) return <MorphBlob seed={seed} className={className ?? "h-full w-full opacity-80"} />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className ?? "absolute inset-0 h-full w-full object-cover"} onError={() => setBroken(true)} />
}
import { categoryLabel, type Assessment } from "@/lib/assessments"
import { apiFetch } from "@/lib/api-client"
import { moduleCodeForSlug } from "@/lib/module-codes"
import {
  buildHeatCells,
  buildResponseBuckets,
  buildVizDimensions,
  vizConfigFor,
  type HistoryPoint,
  type VizDimension,
} from "@/lib/report-viz"
import type { DimensionScore } from "@/lib/scoring"
import { clearProgress, saveResult, useHydrated, useResult, useResultHistory } from "@/lib/store"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"
import { ScoreRing } from "./score-ring"
import { TraitRadar } from "./trait-radar"
import { IQResultsDashboard, IQScaleHero } from "./iq-results-dashboard"
import { PreferenceQuestionReview } from "./preference-question-review"
import { HorizontalBars } from "./charts/horizontal-bars"
import { ResponseDistribution } from "./charts/response-distribution"
import { QuestionHeatmap } from "./charts/question-heatmap"
import { TraitSpectrum } from "./charts/trait-spectrum"
import { ProgressChart } from "./charts/progress-chart"

const BAND_LABEL: Record<DimensionScore["band"], string> = {
  high: "Pronounced",
  balanced: "Balanced",
  low: "Quiet",
}

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.08, type: "spring" as const, stiffness: 160, damping: 22 } }),
}

async function resolveWikiImage(name?: string | null, fallbackName?: string | null): Promise<string | null> {
  const names = [name, fallbackName].map((value) => (value || "").trim()).filter(Boolean)
  const titles: string[] = []
  for (const key of names) {
    if (!titles.includes(key)) titles.push(key)
    if (key.toLowerCase().startsWith("the ")) {
      const short = key.slice(4)
      if (short && !titles.includes(short)) titles.push(short)
    }
  }
  for (const title of titles) {
    try {
      const url =
        "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail" +
        "&pithumbsize=500&pilicense=free&redirects=1&formatversion=2&format=json&origin=*" +
        `&titles=${encodeURIComponent(title)}`
      const res = await fetch(url)
      if (!res.ok) continue
      const json = await res.json()
      const src = json?.query?.pages?.[0]?.thumbnail?.source
      if (typeof src === "string" && src) return src
    } catch {
      // try next candidate title
    }
  }
  return null
}

function needsDetailedInsights(insights: unknown): boolean {
  if (!Array.isArray(insights) || !insights.length) return true
  return insights.some((item: any) => {
    const text = String(item?.insight ?? "")
    const lower = text.toLowerCase()
    return (
      text.length < 140 ||
      lower.includes("suggests a preference in this") ||
      lower.includes("you selected") ||
      lower.includes("for this question:") ||
      lower.includes("that places your response")
    )
  })
}

export function ResultsView({ assessment }: { assessment: Assessment }) {
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const hydrated = useHydrated()
  const result = useResult(assessment.slug) as any
  const aiReport = result?.report ?? null
  const localHistory = useResultHistory(assessment.slug) ?? []
  const [serverHistory, setServerHistory] = useState<HistoryPoint[] | null>(null)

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

  useEffect(() => {
    if (!hydrated || !result || assessment.slug === "logical-reasoning" || result.insightsRegeneratedAt) return
    if (!result.reportId || !needsDetailedInsights(result.report?.question_insights)) return
    let active = true
    apiFetch(`/assessments/reports/${result.reportId}/insights/`, {
      method: "POST",
      body: JSON.stringify({ module_id: code }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !Array.isArray(json?.question_insights) || !json.question_insights.length) return
        saveResult(assessment.slug, {
          ...result,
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
  }, [code, hydrated, result])

  const archetype = aiReport?.archetype ?? result?.archetype ?? null
  const historical = aiReport?.historical_figure ?? result?.historical_figure ?? null
  const [resolvedArchetypeImage, setResolvedArchetypeImage] = useState<string | null>(null)
  const [resolvedHistoricalImage, setResolvedHistoricalImage] = useState<string | null>(null)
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

  useEffect(() => {
    let active = true
    if (archetype?.name && !archetype?.image_url) {
      resolveWikiImage(archetype.image_query ?? archetype.name, archetype.name).then((url) => {
        if (active) setResolvedArchetypeImage(url)
      })
    } else {
      setResolvedArchetypeImage(null)
    }
    if (historical?.name && !historical?.image_url) {
      resolveWikiImage(historical.name).then((url) => {
        if (active) setResolvedHistoricalImage(url)
      })
    } else {
      setResolvedHistoricalImage(null)
    }
    return () => {
      active = false
    }
  }, [archetype?.id, archetype?.name, archetype?.image_url, archetype?.image_query, historical?.id, historical?.name, historical?.image_url])

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />

  if (!result) {
    return (
      <section className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5 py-24 text-center">
        <MorphBlob seed={assessment.seed} className="size-32" />
        <h1 className="text-balance text-3xl font-semibold tracking-tight">No report yet</h1>
        <p className="leading-relaxed text-muted-foreground">Complete the {assessment.title} assessment to generate your personal report.</p>
        <Link href={`/assessments/${code}/take`} className="rounded-full bg-foreground px-6 py-3 font-medium text-background">Begin assessment</Link>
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
  const cells = buildHeatCells(perQuestion)
  const hasResponses = perQuestion.length > 0
  const objectiveResponses = cells.some((cell) => cell.correct !== null)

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

  const normalizeDimensionKey = (key: string) => key.toLowerCase().replace(/[-\s]+/g, "_")
  const isCognitive = !!result.correct
  const isIQ = assessment.slug === "logical-reasoning" && !!result.iq
  const weightedScore = Number(result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0)
  const ringValue = isIQ ? weightedScore : isCognitive ? result.overall : (top?.score ?? 0)
  const ringMax = 100
  const ringLabel = isIQ ? "Weighted cognitive score / 100" : isCognitive ? `${result.correct?.right} of ${result.correct?.total} correct` : (top?.label ?? "Overall")

  const baseSummary = isIQ
    ? `Weighted cognitive score: ${weightedScore.toFixed(1)}/100. You answered ${result.iq?.overall?.answered ?? 0} of ${result.iq?.overall?.total_questions ?? 0} items, with ${result.iq?.overall?.correct ?? 0} correct and ${result.iq?.overall?.unanswered ?? 0} unanswered. Strongest area: ${(result.iq?.strengths?.[0]?.label || top?.label || "\u2014")}. Main growth area: ${(result.iq?.areas_for_improvement?.[0]?.label || bottom?.label || "\u2014")}.`
    : isCognitive
    ? `You answered ${result.correct?.right} of ${result.correct?.total} items correctly. Your strongest area was ${top?.label?.toLowerCase?.() ?? "\u2014"} (${top?.score ?? 0}), while ${bottom?.label?.toLowerCase?.() ?? "\u2014"} (${bottom?.score ?? 0}) offers the most room to grow.`
    : `Your profile is led by ${top?.label?.toLowerCase?.() ?? "\u2014"} (${top?.score ?? 0})${sorted[1] ? `, with ${sorted[1].label.toLowerCase()} (${sorted[1].score}) close behind` : ""}. ${bottom?.label ?? ""} (${bottom?.score ?? 0}) is your quietest dimension.`
  const summary = (aiReport?.summary as string | undefined) || baseSummary
  const shortDescription = (aiReport?.short_description as string | undefined) || ""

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

  const identitySection = (archetype || historical) ? (
    <section aria-labelledby="identity-title" className="grid gap-5 lg:grid-cols-2">
      {archetype ? (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="viz-card group h-full overflow-hidden rounded-3xl bg-card">
          <div className="grid h-full gap-0 md:min-h-[420px] md:grid-cols-[minmax(0,240px)_1fr]">
            <div className="relative h-full min-h-[300px] overflow-hidden bg-[color:var(--module-soft)]">
              <ArtImage src={archetype.image_url ?? resolvedArchetypeImage ?? archetype.image_path} alt={archetype.name || "Archetype"} seed={assessment.seed + 11} className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
            </div>
            <div className="flex h-full flex-col gap-3 p-6 md:p-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Your archetype{archetype.theme ? ` · ${archetype.theme}` : ""}</p>
              <h2 id="identity-title" className="text-3xl font-semibold tracking-tight">{archetype.name}</h2>
              {archetype.tagline ? <p className="text-base font-medium" style={{ color: viz.accent }}>{archetype.tagline}</p> : null}
              <p className="leading-relaxed text-muted-foreground">{archetype.description}</p>
              {archetype.relative_note ? <p className="rounded-2xl bg-background/70 p-4 text-sm leading-relaxed text-foreground/85"><span className="font-medium">Relative pattern: </span>{archetype.relative_note}</p> : null}
              <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground/80">{archetype.disclaimer || "A symbolic narrative based on this attempt; not a validated personality type."}</p>
            </div>
          </div>
        </motion.article>
      ) : <div />}
      {historical ? (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="viz-card group h-full overflow-hidden rounded-3xl bg-card">
          <div className="grid h-full gap-0 md:min-h-[420px] md:grid-cols-[minmax(0,240px)_1fr]">
            <div className="relative h-full min-h-[300px] overflow-hidden bg-[color:var(--module-soft)]">
              <ArtImage src={historical.image_url ?? resolvedHistoricalImage ?? historical.image_path} alt={historical.name || "Historical figure"} seed={assessment.seed + 29} className="absolute inset-0 h-full w-full object-cover object-[50%_22%] grayscale-[12%] transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
            </div>
            <div className="flex h-full flex-col gap-3 p-6 md:p-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Historical lens{historical.role ? ` · ${historical.role}` : ""}</p>
              <h3 className="text-3xl font-semibold tracking-tight">{historical.name}</h3>
              <p className="leading-relaxed text-muted-foreground">{historical.story}</p>
              {historical.connection ? <p className="rounded-2xl bg-background/70 p-4 text-sm leading-relaxed text-foreground/85"><span className="font-medium">A reflective lens: </span>{historical.connection}</p> : null}
              {historical.reflection ? <p className="text-sm leading-relaxed text-muted-foreground"><span className="font-medium text-foreground/80">Try this: </span>{historical.reflection}</p> : null}
              <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground/80">{historical.disclaimer || "Historical illustration only; not evidence of similarity, diagnosis, or endorsement."}</p>
            </div>
          </div>
        </motion.article>
      ) : <div />}
    </section>
  ) : null

  return (
    <div
      className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-10 md:gap-14 md:py-16"
      style={{ "--module-accent": viz.accent, "--module-soft": viz.soft } as CSSProperties}
    >
      {isIQ ? <IQScaleHero iq={result.iq} /> : null}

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
            <motion.p variants={rise} custom={2} className="text-pretty text-lg leading-relaxed text-muted-foreground">{summary}</motion.p>
            {aiReport?.timing_note && (
              <motion.p variants={rise} custom={3} className="text-pretty text-sm leading-relaxed text-muted-foreground/80">{aiReport.timing_note}</motion.p>
            )}
          </div>
          <motion.div variants={rise} custom={3} className="flex justify-center">
            <ScoreRing value={ringValue} label={ringLabel} max={ringMax} />
          </motion.div>
        </div>
      </motion.section>

      {shortDescription ? (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-card p-6 md:p-8"
          aria-labelledby="snapshot-title"
        >
          <h2 id="snapshot-title" className="text-2xl font-semibold tracking-tight">Profile snapshot</h2>
          <p className="mt-3 whitespace-pre-line text-pretty leading-relaxed text-muted-foreground">{shortDescription}</p>
        </motion.section>
      ) : null}

      {identitySection}

      {isIQ ? (
        <IQResultsDashboard assessment={assessment} iq={result.iq} interpretation={aiReport?.interpretation} />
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

            {hasResponses ? (
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="viz-card flex flex-col gap-3 rounded-3xl bg-card p-6">
                  <h3 className="text-xl font-semibold tracking-tight">Response distribution</h3>
                  <p className="text-sm text-muted-foreground">
                    Where your chosen options fell within each dimension&apos;s option range.
                  </p>
                  <ResponseDistribution buckets={buckets} accent={viz.accent} soft={viz.soft} objective={objectiveResponses} />
                </div>
                <div className="viz-card flex flex-col gap-3 rounded-3xl bg-card p-6">
                  <h3 className="text-xl font-semibold tracking-tight">Question map</h3>
                  <p className="text-sm text-muted-foreground">
                    {objectiveResponses
                      ? "One square per question. Solid colour marks a correct answer; muted marks incorrect or unanswered."
                      : "One square per question. Colour reflects the option position you chose, not a clinical band."}
                  </p>
                  <QuestionHeatmap cells={cells} accent={viz.accent} />
                </div>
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

          <PreferenceQuestionReview
            insights={aiReport?.question_insights ?? []}
            questions={result.questions ?? []}
            answers={result.answers ?? {}}
          />

          <section aria-labelledby="detail-title" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 id="detail-title" className="text-3xl font-semibold tracking-tight">Detailed report</h2>
              <p className="max-w-2xl leading-relaxed text-muted-foreground">What each score suggests about how you tend to operate, possible blind spots, and practical steps to develop or manage it.</p>
            </div>
            <div className="flex flex-col gap-5">
              {sorted.map((d, i) => {
                const aiDim = reportDims.find(
                  (x: any) =>
                    x.domain === d.key ||
                    (x.label && normalizeDimensionKey(x.label) === normalizeDimensionKey(d.label)),
                )
                const fallbackText =
                  d.band === "high"
                    ? d.poles.high || `Your answers sit toward the higher end of ${d.label.toLowerCase()}.`
                    : d.band === "low"
                      ? d.poles.low || `Your answers sit toward the lower end of ${d.label.toLowerCase()}.`
                      : `You sit in the middle range, drawing on both ends of ${d.label.toLowerCase()}.`
                const meaning = aiDim?.meaning
                const tendencies = aiDim?.behavioral_tendencies || aiDim?.interpretation || fallbackText
                const blindSpots = aiDim?.potential_blind_spots
                const implications = aiDim?.professional_personal_implications
                const exercises =
                  aiDim?.development_exercises ||
                  aiDim?.action ||
                  (d.orientation === "negative"
                    ? `Name one recurring situation where ${d.label.toLowerCase()} appears, then write the transparent alternative you would use next time.`
                    : `Choose one situation where ${d.label.toLowerCase()} matters and try a small, specific experiment this week.`)
                const exerciseLabel =
                  d.orientation === "negative"
                    ? "Management practices"
                    : d.orientation === "neutral"
                      ? "Ways to experiment"
                      : "Development exercises"
                return (
                  <motion.article key={d.key} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 2) * 0.08, type: "spring", stiffness: 140, damping: 20 }} className="flex flex-col gap-5 rounded-3xl bg-card p-6 md:p-8">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="relative flex size-11 items-center justify-center">
                          <MorphBlob seed={assessment.seed + i * 13} duration={7 + i} className="absolute inset-0 size-11" />
                          <span className="relative text-sm font-semibold tabular-nums">{Math.round(d.score)}</span>
                        </span>
                        <h3 className="text-lg font-semibold">{d.label}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {d.orientation === "neutral" ? (
                          <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground">Preference</span>
                        ) : d.orientation === "negative" ? (
                          <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground">Manage</span>
                        ) : null}
                        <span className={cn("rounded-full px-3 py-1 text-xs font-medium", d.band === "high" && "bg-primary text-primary-foreground", d.band === "balanced" && "bg-muted text-foreground", d.band === "low" && "border border-border text-muted-foreground")}>{BAND_LABEL[d.band as keyof typeof BAND_LABEL] ?? d.band}</span>
                      </div>
                    </div>
                    <div className="grid gap-5 md:grid-cols-2">
                      <DimensionField title="What it means" text={meaning} />
                      <DimensionField title="Behavioural tendencies" text={tendencies} />
                      <DimensionField title="Possible blind spots" text={blindSpots} />
                      <DimensionField title="Professional & personal implications" text={implications} />
                    </div>
                    <div className="flex gap-3 rounded-2xl bg-background p-4">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium">{exerciseLabel}</p>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{exercises}</p>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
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
                      <h3 className="text-lg font-semibold">{insight.title || insight.label}</h3>
                    </div>
                    <p className="text-pretty leading-relaxed text-muted-foreground">{insight.insight || insight.interpretation}</p>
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
        </>
      )}

      <section className="flex flex-col items-center gap-4 rounded-3xl bg-card p-6 text-center md:p-8" data-print-hide aria-labelledby="rate-title">
        <h2 id="rate-title" className="text-2xl font-semibold tracking-tight">
          {ratingSaved ? "Thanks for rating" : "Rate your experience"}
        </h2>
        {ratingStars("lg")}
        {ratingSaved ? <p className="text-sm text-muted-foreground">Your rating was saved.</p> : null}
      </section>

      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between" data-print-hide>
        <div className="flex flex-wrap gap-3">
          <Link href={`/assessments/${code}/take`} onClick={() => clearProgress(assessment.slug)} className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 font-medium text-background">
            <RotateCcw className="size-4" aria-hidden="true" /> Retake assessment
          </Link>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 font-medium transition-colors hover:border-foreground/40">
            <Printer className="size-4" aria-hidden="true" /> Save as PDF
          </button>
        </div>
        <Link href="/assessments" className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">Explore more assessments <ArrowRight className="size-4" aria-hidden="true" /></Link>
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

function DimensionField({ title, text }: { title: string; text?: string | null }) {
  if (!text) return null
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <p className="text-pretty text-sm leading-relaxed">{text}</p>
    </div>
  )
}
