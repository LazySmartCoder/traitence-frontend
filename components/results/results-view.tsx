"use client"

import { motion } from "motion/react"
import { ArrowRight, Lightbulb, Printer, RotateCcw } from "lucide-react"
import Link from "next/link"
import { categoryLabel, type Assessment } from "@/lib/assessments"
import { moduleCodeForSlug } from "@/lib/module-codes"
import type { DimensionScore } from "@/lib/scoring"
import { clearProgress, useHydrated, useResult } from "@/lib/store"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"
import { ScoreRing } from "./score-ring"
import { TraitRadar } from "./trait-radar"
import { IQResultsDashboard } from "./iq-results-dashboard"

const BAND_LABEL: Record<DimensionScore["band"], string> = {
  high: "Pronounced",
  balanced: "Balanced",
  low: "Quiet",
}

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.08, type: "spring" as const, stiffness: 160, damping: 22 } }),
}

export function ResultsView({ assessment }: { assessment: Assessment }) {
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const hydrated = useHydrated()
  const result = useResult(assessment.slug) as any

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

  const dims = assessment.dimensions || []
  const sorted = [...(result.dimensions || [])].sort((a: any, b: any) => b.score - a.score)
  const top = sorted[0]
  const bottom = sorted[sorted.length - 1]
  const normalizeDimensionKey = (key: string) => key.toLowerCase().replace(/[-\s]+/g, "_")
  const dimMeta = (key: string) => dims.find((d: any) => normalizeDimensionKey(d.key) === normalizeDimensionKey(key))
  const isCognitive = !!result.correct
  const isIQ = assessment.slug === "logical-reasoning" && !!result.iq
  const ringValue = isCognitive ? result.overall : (top?.score ?? 0)
  const ringLabel = isCognitive ? `${result.correct?.right} of ${result.correct?.total} correct` : (top?.label ?? "Overall")

  const summary = isIQ
    ? `Weighted cognitive score: ${Number(result.iq?.overall?.weighted_cognitive_score ?? result.overall ?? 0).toFixed(1)}/100. Strongest area: ${(result.iq?.strengths?.[0]?.label || top?.label || "—")}. Main growth area: ${(result.iq?.areas_for_improvement?.[0]?.label || bottom?.label || "—")}. This is a descriptive performance report, not a standardized IQ or percentile.`
    : isCognitive
    ? `You answered ${result.correct?.right} of ${result.correct?.total} items correctly. Your strongest area was ${top?.label?.toLowerCase?.() ?? "—"} (${top?.score ?? 0}), while ${bottom?.label?.toLowerCase?.() ?? "—"} (${bottom?.score ?? 0}) offers the most room to grow.`
    : `Your profile is led by ${top?.label?.toLowerCase?.() ?? "—"} (${top?.score ?? 0})${sorted[1] ? `, with ${sorted[1].label.toLowerCase()} (${sorted[1].score}) close behind` : ""}. ${bottom?.label ?? ""} (${bottom?.score ?? 0}) is your quietest dimension.`

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-10 md:gap-14 md:py-16">
      <motion.section initial="hidden" animate="show" className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-12" aria-labelledby="report-title">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-96 opacity-50">
          <MorphBlob seed={assessment.seed + 3} className="size-full" />
        </div>
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-2xl flex-col gap-4">
            <motion.p variants={rise} custom={0} className="text-sm text-muted-foreground">
              {categoryLabel(assessment.category)} A· Completed {new Date(result.completedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </motion.p>
            <motion.h1 variants={rise} custom={1} id="report-title" className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">Your {assessment.title} report</motion.h1>
            <motion.p variants={rise} custom={2} className="text-pretty text-lg leading-relaxed text-muted-foreground">{summary}</motion.p>
          </div>
          <motion.div variants={rise} custom={3} className="flex justify-center">
            <ScoreRing value={ringValue} label={ringLabel} />
          </motion.div>
        </div>
      </motion.section>

      {isIQ ? (
        <IQResultsDashboard assessment={assessment} iq={result.iq} />
      ) : (
        <>
          <section className="grid gap-6 lg:grid-cols-5" aria-labelledby="map-title">
            <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="rounded-3xl bg-card p-6 lg:col-span-3">
              <h2 id="map-title" className="text-xl font-semibold tracking-tight">Your dimension map</h2>
              <p className="mt-1 text-sm text-muted-foreground">Each axis runs from 0 at the centre to 100 at the edge.</p>
              <TraitRadar data={(result.dimensions || []).map((d: any) => ({ label: d.label, score: d.score }))} />
            </motion.div>
            <div className="flex flex-col gap-3 rounded-3xl bg-card p-6 lg:col-span-2">
              <h2 className="text-xl font-semibold tracking-tight">At a glance</h2>
              <ul className="mt-2 flex flex-col gap-5">
                {sorted.map((d: any, i: number) => (
                  <li key={d.key} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{d.label}</span>
                      <span className="text-sm tabular-nums text-muted-foreground">{d.score}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <motion.div className={cn("h-full rounded-full", i === 0 ? "bg-primary" : "bg-foreground/80")} initial={{ width: 0 }} whileInView={{ width: `${Math.max(d.score, 3)}%` }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1, type: "spring", stiffness: 60, damping: 16 }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="detail-title" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 id="detail-title" className="text-3xl font-semibold tracking-tight">Detailed report</h2>
              <p className="max-w-2xl leading-relaxed text-muted-foreground">What each score suggests about how you tend to operate, and one practical experiment to try this week.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {sorted.map((d: any, i: number) => {
                const meta = dimMeta(d.key)
                const text = meta
                  ? d.band === "high"
                    ? meta.high
                    : d.band === "low"
                      ? meta.low
                      : `You sit in the middle range — flexibly drawing on both ends.`
                  : `This score reflects your responses across ${d.label.toLowerCase()}.`
                return (
                  <motion.article key={d.key} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: (i % 2) * 0.08, type: "spring", stiffness: 140, damping: 20 }} className="group flex flex-col gap-4 rounded-3xl bg-card p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="relative flex size-11 items-center justify-center">
                          <MorphBlob seed={assessment.seed + i * 13} duration={7 + i} className="absolute inset-0 size-11" />
                          <span className="relative text-sm font-semibold tabular-nums">{d.score}</span>
                        </span>
                        <h3 className="text-lg font-semibold">{d.label}</h3>
                      </div>
                      <span className={cn("rounded-full px-3 py-1 text-xs font-medium", d.band === "high" && "bg-primary text-primary-foreground", d.band === "balanced" && "bg-muted text-foreground", d.band === "low" && "border border-border text-muted-foreground")}>{BAND_LABEL[d.band as keyof typeof BAND_LABEL]}</span>
                    </div>
                    <p className="text-pretty leading-relaxed text-muted-foreground">{text}</p>
                    <div className="mt-auto flex gap-3 rounded-2xl bg-background p-4">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <p className="text-sm leading-relaxed"><span className="font-medium">Try this: </span>{meta?.tip ?? `Notice one situation where ${d.label.toLowerCase()} matters and try one small deliberate change this week.`}</p>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          </section>
        </>
      )}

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
    </div>
  )
}
