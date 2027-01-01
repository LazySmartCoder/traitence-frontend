"use client"

import { motion, useReducedMotion } from "motion/react"
import { ArrowUpRight, Check, Lock, ShieldCheck, Sparkles } from "lucide-react"
import Image from "next/image"
import { type ReactNode } from "react"

import { categoryLabel, type Assessment } from "@/lib/assessments"
import { buildVizDimensions, vizConfigFor, type VizDimension } from "@/lib/report-viz"
import { MorphBlob } from "@/components/morph-blob"
import { DetailedDimensionCard } from "@/components/results/detailed-dimension-card"
import { PreferenceQuestionReview } from "@/components/results/preference-question-review"
import { ScoreRing, formatTimingFigure } from "@/components/results/score-ring"
import { NextAssessmentCard } from "@/components/results/next-assessment-card"

type Preview = {
  next_assessment?: { code?: string; slug?: string; name?: string; reason?: string; cta?: string } | null
  opening_summary?: string
  overall_score?: number
  strongest?: { key: string; label: string; score: number; band: string } | null
  weakest?: { key: string; label: string; score: number; band: string } | null
  simplified_dimensions?: { key: string; label: string; band: string; is_strongest?: boolean; is_weakest?: boolean }[]
  sample_dimension?: {
    key: string
    label: string
    score: number
    band: string
    meaning?: string
    behavioral_tendencies?: string
    potential_blind_spots?: string
    professional_personal_implications?: string
    development_exercises?: string
  } | null
  insight_cards?: { kind: string; title: string; detail?: string; preview?: string; locked?: boolean }[]
  question_preview?: { number?: number | string; question?: string; answer?: string; options?: string[]; domain?: string; insight?: string }[]
  question_count?: number
  archetype_preview?: { name: string; theme?: string; tagline?: string; image_url?: string; preview_reason: string; disclaimer: string } | null
  historical_preview?: { name: string; role?: string; image_url?: string; preview_reason: string; disclaimer: string } | null
  response_quality?: {
    average_seconds_per_question?: number | null
    confidence?: string
    warning?: string | null
    confidence_note?: string | null
  } | null
  score_reconciliation?: { basis?: string; reconciles?: boolean } | null
  disclaimer?: string
}

const FREE_ITEMS = [
  "Overall score",
  "Strongest and lowest dimension in this attempt",
  "Simplified dimension visualisation",
  "One complete sample dimension interpretation",
  "One meaningful insight from your answers",
  "Short archetype and historical lens preview",
]

const PAID_ITEMS = [
  "Complete dimension breakdown",
  "Detailed interpretations for every dimension",
  "Behavioural patterns and contradictions",
  "Potential blind spots",
  "Strength utilisation",
  "Personalised development exercises",
  "Complete archetype and historical lens",
  "Question-by-question analysis",
  "Downloadable certificate and PDF",
]

const BAND_POSITION: Record<string, number> = {
  pronounced: 88,
  balanced: 54,
  quieter: 24,
}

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

export function scrollToPlusPlan() {
  window.dispatchEvent(new Event("traitence:select-plus-plan"))
  requestAnimationFrame(() => {
    document.getElementById("traitence-plus-plan")?.scrollIntoView({ behavior: "smooth", block: "center" })
  })
}

function LockedInsightCard({ title, preview }: { title: string; preview?: string }) {
  return (
    <article className="relative flex flex-col gap-3 overflow-hidden rounded-3xl border border-border/70 bg-card/70 p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground">
          <Lock className="size-4" aria-hidden="true" />
        </span>
        <div className="flex flex-col">
          <h3 className="text-lg font-semibold leading-snug">{title}</h3>
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">In the full report</span>
        </div>
      </div>
      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{preview}</p>
      <div aria-hidden="true" className="mt-auto space-y-2 pt-2 opacity-40">
        <div className="h-2 w-11/12 rounded-full bg-foreground/15" />
        <div className="h-2 w-4/5 rounded-full bg-foreground/10" />
      </div>
    </article>
  )
}

export function FreeReportExperience({
  assessment,
  moduleCode,
  result,
  checkoutSlot,
}: {
  assessment: Assessment
  moduleCode: string
  result: any
  checkoutSlot: ReactNode
}) {
  const preview: Preview = result?.free_preview ?? result?.report?.free_preview ?? {}
  const quality = preview.response_quality ?? result?.response_quality ?? null
  const reconciliation = preview.score_reconciliation ?? null
  const viz = vizConfigFor(moduleCode)
  const isIQ = !!result?.iq
  const isCognitive = !!result?.correct
  const dims = Array.isArray(result?.dimensions) ? result.dimensions : []
  const sorted = [...dims].sort((a: any, b: any) => (b?.score ?? 0) - (a?.score ?? 0))
  const top = sorted[0]
  const bottom = sorted[sorted.length - 1]
  const strongest = preview.strongest ?? (top ? { key: top.key, label: top.label, score: Number(top.score), band: top.band } : null)
  const weakest = preview.weakest ?? (bottom ? { key: bottom.key, label: bottom.label, score: Number(bottom.score), band: bottom.band } : null)
  const overall = Number(
    isIQ
      ? (result?.iq?.overall?.weighted_cognitive_score ?? result?.overall ?? 0)
      : (result?.overall ?? preview.overall_score ?? 0),
  )
  const timingFigure = formatTimingFigure(result?.report?.timing?.total_seconds ?? result?.iq?.timing?.total_response_time_seconds)
  const completedAt =
    typeof result?.completedAt === "number"
      ? new Date(result.completedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
      : null

  const openingSummary =
    preview.opening_summary ||
    (typeof result?.report?.friend_note === "string" && result.report.friend_note.trim()) ||
    (typeof result?.report?.summary === "string" && result.report.summary.trim()) ||
    `In this attempt, ${strongest?.label?.toLowerCase() ?? "your leading dimension"} came through most strongly and ${weakest?.label?.toLowerCase() ?? "the other dimension"} sat lower. These results reflect your responses in this assessment, not a permanent definition of you.`

  const simplified = Array.isArray(preview.simplified_dimensions) ? preview.simplified_dimensions : []
  const sample = preview.sample_dimension
  const sampleViz: VizDimension | null = sample
    ? {
        ...buildVizDimensions(
          [{ key: sample.key, label: sample.label, score: sample.score, band: sample.band }],
          [],
          [],
          moduleCode,
        )[0],
      }
    : null
  const insightCards = Array.isArray(preview.insight_cards) ? preview.insight_cards : []

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-6 pb-28 md:gap-10 md:pt-8 md:pb-32" style={{ "--module-accent": viz.accent, "--module-soft": viz.soft } as React.CSSProperties}>
      <section className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-12" aria-labelledby="free-report-title">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-96 opacity-50">
          <MorphBlob seed={assessment.seed + 3} className="size-full" />
        </div>
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-2xl flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {categoryLabel(assessment.category)}{completedAt ? ` · Completed ${completedAt}` : ""}
            </p>
            <h1 id="free-report-title" className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
              Your {assessment.title} report
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{openingSummary}</p>
            {quality?.warning ? (
              <div className="flex items-start gap-3 rounded-2xl border border-border bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground" role="note">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p>{quality.warning}</p>
              </div>
            ) : null}
            {reconciliation?.basis ? (
              <p className="text-xs leading-relaxed text-muted-foreground/80">{reconciliation.basis}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 justify-center">
            <ScoreRing
              value={Math.round(overall)}
              label={isCognitive ? `${result.correct?.right ?? 0} of ${result.correct?.total ?? 0} right` : "Your score / 100"}
              max={100}
              displayValue={timingFigure}
              displayLabel={timingFigure ? "time taken" : undefined}
            />
          </div>
        </div>
      </section>

      <ResonanceMarquee />

      <section aria-labelledby="free-highlights-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="free-highlights-title" className="text-2xl font-semibold tracking-tight md:text-3xl">Where you landed</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Two anchors from this attempt, plus a simplified view of the measured dimensions.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {strongest ? (
            <div className="flex flex-col gap-2 rounded-3xl border border-border/70 bg-card p-6">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: viz.accent }} /> Strongest dimension
              </span>
              <p className="text-xl font-semibold tracking-tight">{strongest.label}</p>
              <p className="text-sm text-muted-foreground">{Math.round(strongest.score)}/100 in this attempt</p>
            </div>
          ) : null}
          {weakest && weakest.key !== strongest?.key ? (
            <div className="flex flex-col gap-2 rounded-3xl border border-border/70 bg-card p-6">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                <span className="size-2 rounded-full bg-muted-foreground/40" /> Lowest in this attempt
              </span>
              <p className="text-xl font-semibold tracking-tight">{weakest.label}</p>
              <p className="text-sm text-muted-foreground">{Math.round(weakest.score)}/100 in this attempt</p>
            </div>
          ) : null}
        </div>

        {simplified.length ? (
          <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 md:p-8">
            <div className="flex flex-col gap-1.5">
              <h3 className="text-xl font-semibold tracking-tight">Simplified dimension map</h3>
              <p className="text-sm text-muted-foreground">
                Relative bands only — exact scores and full interpretations for every dimension are in the full report.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {simplified.map((dim) => (
                <div key={dim.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className={dim.is_strongest || dim.is_weakest ? "font-medium" : ""}>{dim.label}</span>
                    <span className="text-xs capitalize text-muted-foreground">{dim.band}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted/70">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${BAND_POSITION[dim.band] ?? 50}%`,
                        background: dim.is_strongest ? viz.accent : dim.is_weakest ? "rgba(120,120,120,0.55)" : "rgba(120,120,120,0.28)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {sampleViz && sample ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xl font-semibold tracking-tight">One dimension, interpreted in full</h3>
              <span className="text-xs text-muted-foreground">A sample of the depth in the full report</span>
            </div>
            <DetailedDimensionCard d={sampleViz} reportDims={[sample]} seed={assessment.seed} index={0} />
            {simplified.length > 1 ? (
              <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-6 text-background md:px-8 md:py-7">
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-accent/25 blur-3xl" />
                <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-background/10 ring-1 ring-background/20">
                      <Lock className="size-5 text-accent" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <p className="text-balance text-xl font-semibold tracking-tight md:text-2xl">
                        The remaining {simplified.length - 1} dimension interpretations are included in the full report.
                      </p>
                      <p className="text-sm text-background/70">
                        Meaning, behavioural tendencies, blind spots and tailored exercises for every dimension.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToPlusPlan}
                    className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-transform hover:scale-[1.02]"
                  >
                    Unlock for free <ArrowUpRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      <section aria-labelledby="answers-reveal-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="answers-reveal-title" className="text-2xl font-semibold tracking-tight md:text-3xl">Your answers reveal more than your score</h2>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            Drawn from your actual answers and scoring pattern in this attempt — not generic labels. One insight is yours to read now; the rest open with the full report.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {insightCards.length ? insightCards.map((card) => (
            card.locked ? (
              <LockedInsightCard key={card.kind} title={card.title} preview={card.preview} />
            ) : (
              <motion.article
                key={card.kind}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-3 rounded-3xl border border-border/70 bg-card p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="relative flex size-9 items-center justify-center">
                    <MorphBlob seed={assessment.seed + 7} className="absolute inset-0 size-9" />
                    <Sparkles className="relative size-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col">
                    <h3 className="text-lg font-semibold leading-snug">{card.title}</h3>
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Free insight</span>
                  </div>
                </div>
                <p className="text-pretty text-sm leading-relaxed text-foreground/90">{card.detail}</p>
                {quality?.confidence_note && quality.confidence === "reduced" ? (
                  <p className="mt-auto text-xs leading-relaxed text-muted-foreground">{quality.confidence_note}</p>
                ) : null}
              </motion.article>
            )
          )) : null}
        </div>
      </section>

      <NextAssessmentCard
        moduleCode={moduleCode}
        moduleName={assessment.title}
        suggestion={result?.next_assessment ?? result?.report?.next_assessment ?? preview.next_assessment}
        topLabel={strongest?.label}
        lowLabel={weakest?.label}
        accent={viz.accent}
        soft={viz.soft}
      />

      <PreferenceQuestionReview
        insights={preview.question_preview ?? result?.question_insights ?? result?.report?.question_insights ?? []}
        questions={result?.questions ?? []}
        answers={result?.answers ?? {}}
        previewCount={5}
        lockedCount={Math.max(0, (preview.question_count ?? 0) - 5)}
        isIQ={isIQ}
        onUnlock={scrollToPlusPlan}
      />

      <section aria-labelledby="compare-title" className="flex flex-col gap-5 rounded-3xl bg-card p-6 md:p-10">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Free vs full report</span>
          <h2 id="compare-title" className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
            Understand what your answers are pointing to
          </h2>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            The free preview gives you the shape of this attempt. The full report adds the interpretation, context and practical next steps behind every score.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/50 p-6">
            <h3 className="text-base font-semibold">Free preview</h3>
            <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              {FREE_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-primary/35 bg-[color:var(--module-soft)]/25 p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base font-semibold">₹29 Full Report</h3>
              <span className="text-xs font-medium text-muted-foreground">One-time</span>
            </div>
            <ul className="flex flex-col gap-2.5 text-sm">
              {PAID_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />{item}</li>
              ))}
            </ul>
            <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground">
              An opportunity to read your results in more depth, at your own pace.
            </p>
          </div>
        </div>
        <button type="button" onClick={scrollToPlusPlan} className="inline-flex w-fit items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-transform hover:scale-[1.01]">
          Unlock for free <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </section>

      <div id="unlock-report" className="rounded-3xl border border-border/70 bg-card/40 p-4 md:p-6">
        {checkoutSlot}
      </div>

      <p className="px-2 text-center text-xs leading-relaxed text-muted-foreground/80">
        {preview.disclaimer || "Traitence assessments are tools for reflection, not clinical diagnoses, standardised IQ tests or validated professional qualifications."}
      </p>
    </div>
  )
}
