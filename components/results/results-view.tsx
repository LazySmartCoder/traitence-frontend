"use client"

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { ArrowRight, Award, Lightbulb, Printer, RotateCcw, Star } from "lucide-react"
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
import { useReportDetail } from "@/lib/report-detail"
import {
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
import { formatTimingFigure, ScoreRing } from "./score-ring"
import { TraitRadar } from "./trait-radar"
import { IQResultsDashboard, IQScaleHero } from "./iq-results-dashboard"
import { PreferenceQuestionReview } from "./preference-question-review"
import { HorizontalBars } from "./charts/horizontal-bars"
import { AnswerCoverage } from "./charts/answer-coverage"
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

async function resolveWikiImage(candidates: (string | null | undefined)[]): Promise<string | null> {
  const names = [...new Set(candidates.map((value) => (value || "").trim()).filter(Boolean))]
  for (const name of names) {
    const queries = [name]
    if (name.toLowerCase().startsWith("the ")) queries.push(name.slice(4))
    for (const query of queries) {
      try {
        const searchUrl =
          "https://en.wikipedia.org/w/api.php?action=query&generator=search" +
          "&gsrnamespace=0&gsrlimit=5&prop=pageimages&piprop=thumbnail" +
          "&pithumbsize=500&pilicense=free&formatversion=2&format=json&origin=*" +
          `&gsrsearch=${encodeURIComponent(query)}`
        const res = await fetch(searchUrl)
        if (res.ok) {
          const json = await res.json()
          const pages: any[] = json?.query?.pages ?? []
          const src = [...pages]
            .sort((a, b) => (a?.index ?? 999) - (b?.index ?? 999))
            .find((page) => typeof page?.thumbnail?.source === "string")?.thumbnail?.source
          if (typeof src === "string" && src) return src
        }
        const titleUrl =
          "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail" +
          "&pithumbsize=500&pilicense=free&redirects=1&formatversion=2&format=json&origin=*" +
          `&titles=${encodeURIComponent(query)}`
        const titleRes = await fetch(titleUrl)
        if (!titleRes.ok) continue
        const titleJson = await titleRes.json()
        const titleSrc = titleJson?.query?.pages?.[0]?.thumbnail?.source
        if (typeof titleSrc === "string" && titleSrc) return titleSrc
      } catch {
        // try the next query
      }
    }
  }
  return null
}

function friendNoteFallback(title: string, lead?: string, quiet?: string): string {
  const leadText = lead?.trim().toLowerCase() || ""
  const quietText = quiet?.trim().toLowerCase() || ""
  const leadSentence = leadText ? leadText.charAt(0).toUpperCase() + leadText.slice(1) : ""
  return leadText && quietText && leadText !== quietText
    ? `Okay, real talk: you brought actual main-character energy to ${title}. ${leadSentence} was glowing, and even the low-key bits, like ${quietText}, had their own little groove. Nothing here says you're bad at anything — it just says you're a whole person with a very you way of showing up. I'm genuinely rooting for you. Keep that spark and go be great.`
    : `Okay, real talk: you showed up for ${title} and made it your own. That alone is a vibe I respect. You answered honestly, kept your cool, and didn't try to perform for the page — and that's the kind of energy I'd keep. You've got this, genuinely.`
}

function IdentityImage({ src, names, alt, seed, className }: { src?: string | null; names: (string | null | undefined)[]; alt: string; seed: number; className?: string }) {
  const namesKey = names.map((value) => value?.trim() ?? "").join("\u0000")
  const [resolved, setResolved] = useState<string | null>(src ?? null)
  useEffect(() => {
    let active = true
    setResolved(src ?? null)
    if (!src && namesKey.trim()) {
      void resolveWikiImage(namesKey.split("\u0000").filter(Boolean)).then((url) => {
        if (active && url) setResolved(url)
      })
    }
    return () => {
      active = false
    }
  }, [src, namesKey])
  return <ArtImage src={resolved} alt={alt} seed={seed} className={className} />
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
  const hydrated = useHydrated()
  const storedResult = useResult(assessment.slug) as any
  const detail = useReportDetail()
  const result = detail ? detail.result : storedResult
  const aiReport = result?.report ?? null
  const localHistory = useResultHistory(assessment.slug) ?? []
  const [serverHistory, setServerHistory] = useState<HistoryPoint[] | null>(null)
  const [revealDone, setRevealDone] = useState(false)
  const [pdfDownloading, setPdfDownloading] = useState(false)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [certDownloading, setCertDownloading] = useState(false)
  const [certError, setCertError] = useState<string | null>(null)

  const handleSavePdf = async () => {
    const ref = result?.reportUid || result?.reportId
    if (!ref) {
      setPdfError("Your report is still being prepared. Please try again shortly.")
      return
    }
    setPdfDownloading(true)
    setPdfError(null)
    try {
      const path = /^\d+$/.test(String(ref))
        ? `/assessments/reports/id/${ref}/pdf/`
        : `/assessments/reports/uid/${encodeURIComponent(String(ref))}/pdf/`
      const res = await apiFetch(path)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json?.detail || `Could not download your PDF (${res.status})`)
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Traitence-${code}-${String(ref)}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err: any) {
      setPdfError(err?.message || "Could not download your PDF. Please try again.")
    } finally {
      setPdfDownloading(false)
    }
  }

  const handleSaveCertificate = async () => {
    const ref = result?.reportUid || result?.reportId
    if (!ref) {
      setCertError("Your certificate is still being prepared. Please try again shortly.")
      return
    }
    setCertDownloading(true)
    setCertError(null)
    try {
      const path = /^\d+$/.test(String(ref))
        ? `/assessments/reports/id/${ref}/certificate/`
        : `/assessments/reports/uid/${encodeURIComponent(String(ref))}/certificate/`
      const res = await apiFetch(path)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json?.detail || `Could not download your certificate (${res.status})`)
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Traitence-Certificate-${code}-${String(ref)}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err: any) {
      setCertError(err?.message || "Could not download your certificate. Please try again.")
    } finally {
      setCertDownloading(false)
    }
  }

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

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />

  if (!result) {
    return (
      <section className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5 pt-8 pb-24 text-center md:pt-10">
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
  const hasResponses = perQuestion.length > 0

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
  const ringLabel = isIQ ? "Your score / 100" : isCognitive ? `${result.correct?.right} of ${result.correct?.total} you got right` : (top?.label ?? "Overall")
  const timingFigure = formatTimingFigure(
    aiReport?.timing?.total_seconds ??
      moduleResult?.timing?.total_seconds ??
      result.iq?.timing?.total_response_time_seconds,
  )

  const aiFriendNote = typeof aiReport?.friend_note === "string" ? aiReport.friend_note.trim() : ""
  const summary = aiFriendNote || (isIQ ? friendNoteFallback(assessment.title, top?.label, bottom?.label) : "")
  const shortDescription = (aiReport?.short_description as string | undefined) || ""

  const fallbackKey = top?.key && IQ_FALLBACK_ARCHETYPES[top.key] ? top.key : "logical_reasoning"
  const fallbackArchetype = IQ_FALLBACK_ARCHETYPES[fallbackKey]
  const fallbackFigure = IQ_FALLBACK_FIGURES[fallbackKey]
  const leadLabel = top?.label?.toLowerCase() ?? "reasoning"
  const quietLabel = bottom?.label?.toLowerCase() ?? "your other areas"
  const archetype = rawArchetype?.name ? rawArchetype : {
    name: fallbackArchetype.name,
    image_query: fallbackArchetype.image_query,
    theme: "Architecture of thought",
    tagline: "A mirror for this attempt, not a label",
    guide_what: `A symbolic lens for the way you leaned on ${leadLabel} in this attempt.`,
    guide_why: `${leadLabel} came through relatively strongly here (${Math.round(top?.score ?? 0)}), while ${quietLabel} was quieter. It is a snapshot of this attempt, not a fixed type.`,
    guide_how: "Choose one real problem this week where you deliberately use this strength, then compare it with your domain scores.",
    disclaimer: "A symbolic narrative based on this attempt; not a validated personality type or standardized IQ category.",
  }
  const historical = rawHistorical?.name ? rawHistorical : {
    name: fallbackFigure.name,
    role: fallbackFigure.role,
    guide_what: `${fallbackFigure.name} is known for work in ${fallbackFigure.role.toLowerCase()}.`,
    guide_why: `Your ${leadLabel} score was relatively higher here. Use ${fallbackFigure.name} as a spark of inspiration, not as a comparison or a claim of similarity.`,
    guide_how: "Pick one small habit from this lens and try it out in something real this week.",
    disclaimer: "Historical illustration only; not evidence of similarity, diagnosis, or endorsement.",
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

  const identitySection = (archetype || historical) ? (
    <section aria-labelledby="identity-title" className="grid gap-5 lg:grid-cols-2">
      {archetype ? (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="viz-card group h-full overflow-hidden rounded-3xl bg-card">
          <div className="grid h-full gap-0 md:min-h-[420px] md:grid-cols-[minmax(0,240px)_1fr]">
            <div className="relative h-full min-h-[300px] overflow-hidden bg-[color:var(--module-soft)]">
              <IdentityImage src={archetype.image_url} names={[archetype.image_query, archetype.name]} alt={archetype.name || "Archetype"} seed={assessment.seed + 11} className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
            </div>
            <div className="flex h-full flex-col gap-3 p-6 md:p-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Your archetype{archetype.theme ? ` · ${archetype.theme}` : ""}</p>
              <h2 id="identity-title" className="text-3xl font-semibold tracking-tight">{archetype.name}</h2>
              {archetype.tagline ? <p className="text-base font-medium" style={{ color: viz.accent }}>{archetype.tagline}</p> : null}
              <div className="mt-1 flex flex-col gap-3">
                <div className="rounded-2xl bg-background/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: viz.accent }}>What</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{archetype.guide_what || archetype.description}</p>
                </div>
                <div className="rounded-2xl bg-background/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: viz.accent }}>Why</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{archetype.guide_why || archetype.relative_note}</p>
                </div>
                <div className="rounded-2xl bg-background/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: viz.accent }}>How</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{archetype.guide_how || "Use this as a reflection prompt and compare it with your domain scores."}</p>
                </div>
              </div>
              <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground/80">{archetype.disclaimer || "A symbolic narrative based on this attempt; not a validated personality type."}</p>
            </div>
          </div>
        </motion.article>
      ) : <div />}
      {historical ? (
        <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="viz-card group h-full overflow-hidden rounded-3xl bg-card">
          <div className="grid h-full gap-0 md:min-h-[420px] md:grid-cols-[minmax(0,240px)_1fr]">
            <div className="relative h-full min-h-[300px] overflow-hidden bg-[color:var(--module-soft)]">
              <IdentityImage src={historical.image_url} names={[historical.name]} alt={historical.name || "Historical figure"} seed={assessment.seed + 29} className="absolute inset-0 h-full w-full object-cover object-[50%_22%] grayscale-[12%] transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
            </div>
            <div className="flex h-full flex-col gap-3 p-6 md:p-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Historical lens{historical.role ? ` · ${historical.role}` : ""}</p>
              <h3 className="text-3xl font-semibold tracking-tight">{historical.name}</h3>
              <div className="mt-1 flex flex-col gap-3">
                <div className="rounded-2xl bg-background/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: viz.accent }}>What</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{historical.guide_what || historical.story}</p>
                </div>
                <div className="rounded-2xl bg-background/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: viz.accent }}>Why</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{historical.guide_why || historical.connection}</p>
                </div>
                <div className="rounded-2xl bg-background/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: viz.accent }}>How</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{historical.guide_how || historical.reflection}</p>
                </div>
              </div>
              <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground/80">{historical.disclaimer || "Historical illustration only; not evidence of similarity, diagnosis, or endorsement."}</p>
            </div>
          </div>
        </motion.article>
      ) : <div />}
    </section>
  ) : null

  const revealValue = isIQ
    ? Number(result.iq?.traitence_iq?.score ?? result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0)
    : Math.max(0, Math.min(100, Number(result.overall ?? 0)))

  return (
    <div
      className="mx-auto flex max-w-6xl flex-col gap-10 px-5 pt-6 pb-10 md:gap-14 md:pt-8 md:pb-16"
      style={{ "--module-accent": viz.accent, "--module-soft": viz.soft } as CSSProperties}
    >
      <AnimatePresence>
        {!revealDone ? <ScoreReveal isIQ={isIQ} value={revealValue} accent={viz.accent} onDone={() => setRevealDone(true)} /> : null}
      </AnimatePresence>
      {isIQ ? <IQScaleHero iq={result.iq} /> : null}

      {!isIQ ? (() => {
        const score = Math.max(0, Math.min(100, Number(result.overall ?? 0)))
        const ticks = [0, 25, 50, 75, 100]
        return (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-8"
            aria-labelledby="score-hero-title"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full opacity-20 blur-3xl" style={{ background: viz.accent }} />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
              <div className="shrink-0">
                <p id="score-hero-title" className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Your score</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <motion.span
                    className="text-6xl font-semibold tabular-nums tracking-tight md:text-7xl"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    {Math.round(score)}
                  </motion.span>
                  <span className="text-base text-muted-foreground/70">/ 100</span>
                </div>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {isCognitive
                    ? `${result.correct?.right ?? 0} of ${result.correct?.total ?? 0} questions right — a snapshot of this attempt.`
                    : "A snapshot across the dimensions measured in this assessment."}
                </p>
              </div>
              <div className="w-full lg:max-w-2xl">
                <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-muted-foreground/60">
                  <span>0</span>
                  <span>100</span>
                </div>
                <div
                  className="relative h-2 rounded-full bg-foreground/[0.06]"
                  role="img"
                  aria-label={`Your score ${score.toFixed(0)} out of 100`}
                >
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ background: `linear-gradient(90deg, ${viz.accent}99, ${viz.accent})`, boxShadow: `0 0 20px ${viz.accent}33` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.2 }}
                  />
                  {ticks.slice(1, -1).map((tick) => (
                    <span
                      key={tick}
                      className="absolute top-1/2 size-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/90"
                      style={{ left: `${tick}%` }}
                    />
                  ))}
                  <motion.div
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    initial={{ left: "0%", opacity: 0 }}
                    animate={{ left: `${score}%`, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.25 }}
                  >
                    <div className="relative">
                      <div className="absolute -inset-2 rounded-full opacity-20 blur-sm" style={{ background: viz.accent }} />
                      <div className="relative size-4 rounded-full border-[3px] border-card shadow-[0_1px_8px_rgba(0,0,0,0.14)]" style={{ background: viz.accent }} />
                    </div>
                  </motion.div>
                </div>
                <div className="relative mt-3 flex justify-between px-0.5 text-[11px] tabular-nums text-muted-foreground/60">
                  {ticks.map((tick) => <span key={tick}>{tick}</span>)}
                </div>
                {(top?.label || (bottom?.label && bottom.label !== top?.label)) ? (
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                    {top?.label ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="size-1.5 rounded-full" style={{ background: viz.accent }} />
                        Leading area <span className="font-medium text-foreground">{top.label}</span>
                      </span>
                    ) : null}
                    {bottom?.label && bottom.label !== top?.label ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-muted-foreground/35" />
                        Room to grow <span className="font-medium text-foreground">{bottom.label}</span>
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </motion.section>
        )
      })() : null}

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
            {aiReport?.timing_note && (
              <motion.p variants={rise} custom={3} className="text-pretty text-sm leading-relaxed text-muted-foreground/80">{aiReport.timing_note}</motion.p>
            )}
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
              {sorted.map((d, i) => {
                const aiDim = reportDims.find(
                  (x: any) =>
                    x.domain === d.key ||
                    (x.label && normalizeDimensionKey(x.label) === normalizeDimensionKey(d.label)),
                )
                const meaning = aiDim?.meaning
                const tendencies = aiDim?.behavioral_tendencies
                const blindSpots = aiDim?.potential_blind_spots
                const implications = aiDim?.professional_personal_implications
                const exercises = aiDim?.development_exercises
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

          <PreferenceQuestionReview
            insights={aiReport?.question_insights ?? []}
            questions={result.questions ?? []}
            answers={result.answers ?? {}}
          />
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
          <button type="button" onClick={handleSavePdf} disabled={pdfDownloading} className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 font-medium transition-colors hover:border-foreground/40 disabled:opacity-60">
            <Printer className="size-4" aria-hidden="true" /> {pdfDownloading ? "Preparing PDF…" : "Save as PDF"}
          </button>
          <button type="button" onClick={handleSaveCertificate} disabled={certDownloading} className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 font-medium transition-colors hover:border-foreground/40 disabled:opacity-60">
            <Award className="size-4" aria-hidden="true" /> {certDownloading ? "Preparing certificate…" : "Get certificate"}
          </button>
        </div>
        <Link href="/assessments" className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">Explore more assessments <ArrowRight className="size-4" aria-hidden="true" /></Link>
      </section>
      {pdfError ? <p className="text-center text-sm text-destructive" role="alert">{pdfError}</p> : null}
      {certError ? <p className="text-center text-sm text-destructive" role="alert">{certError}</p> : null}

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
