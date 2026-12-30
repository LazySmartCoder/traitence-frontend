"use client"

import { motion } from "motion/react"

export function ScoreSnapshotCard({
  score,
  accent,
  isCognitive = false,
  rightCount = 0,
  totalCount = 0,
  topLabel,
  bottomLabel,
}: {
  score: number
  accent: string
  isCognitive?: boolean
  rightCount?: number
  totalCount?: number
  topLabel?: string | null
  bottomLabel?: string | null
}) {
  const clampedScore = Math.max(0, Math.min(100, Number(score || 0)))
  const showBottom = Boolean(bottomLabel && bottomLabel !== topLabel)

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 md:p-10"
      aria-labelledby="score-hero-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-24 size-80 rounded-full opacity-15 blur-3xl"
        style={{ background: accent }}
      />
      <div className="relative grid gap-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
        <div
          className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-border/70 bg-background/70 px-8 py-9 md:w-60"
          role="img"
          aria-label={`Your score ${Math.round(clampedScore)} out of 100`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-8 top-0 h-1 rounded-b-full"
            style={{ background: accent }}
          />
          <p id="score-hero-title" className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            Your score
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <motion.span
              className="text-7xl font-semibold tabular-nums tracking-tight md:text-8xl"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {Math.round(clampedScore)}
            </motion.span>
            <span className="text-base font-medium text-muted-foreground/70">/ 100</span>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <p className="max-w-xl text-pretty text-lg font-medium leading-relaxed text-foreground">
            {isCognitive
              ? `${rightCount} of ${totalCount} questions right — a snapshot of this attempt.`
              : "A snapshot across the dimensions measured in this assessment."}
          </p>
          {(topLabel || showBottom) ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {topLabel ? (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ background: accent }} />
                    Leading area
                  </span>
                  <p className="mt-2.5 text-lg font-semibold tracking-tight">{topLabel}</p>
                </div>
              ) : null}
              {showBottom ? (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    <span className="size-2 rounded-full bg-muted-foreground/40" />
                    Room to grow
                  </span>
                  <p className="mt-2.5 text-lg font-semibold tracking-tight">{bottomLabel}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </motion.section>
  )
}
