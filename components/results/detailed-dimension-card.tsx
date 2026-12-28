"use client"

import { motion } from "motion/react"
import { Lightbulb } from "lucide-react"
import type { DimensionScore } from "@/lib/scoring"
import type { VizDimension } from "@/lib/report-viz"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"

const BAND_LABEL: Record<DimensionScore["band"], string> = {
  high: "Pronounced",
  balanced: "Balanced",
  low: "Quiet",
}

function normalizeDimensionKey(key: string) {
  return key.toLowerCase().replace(/[-\s]+/g, "_")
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

export function DetailedDimensionCard({
  d,
  reportDims,
  seed,
  index,
}: {
  d: VizDimension
  reportDims: any[]
  seed: number
  index: number
}) {
  const aiDim = (reportDims || []).find(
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
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index % 2) * 0.08, type: "spring", stiffness: 140, damping: 20 }}
      className="flex flex-col gap-5 rounded-3xl bg-card p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="relative flex size-11 items-center justify-center">
            <MorphBlob seed={seed + index * 13} duration={7 + index} className="absolute inset-0 size-11" />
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
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              d.band === "high" && "bg-primary text-primary-foreground",
              d.band === "balanced" && "bg-muted text-foreground",
              d.band === "low" && "border border-border text-muted-foreground",
            )}
          >
            {BAND_LABEL[d.band as keyof typeof BAND_LABEL] ?? d.band}
          </span>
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
}
