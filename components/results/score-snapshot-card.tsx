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
  const ticks = [0, 25, 50, 75, 100]

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl bg-card p-6 md:p-8"
      aria-labelledby="score-hero-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full opacity-20 blur-3xl"
        style={{ background: accent }}
      />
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
              {Math.round(clampedScore)}
            </motion.span>
            <span className="text-base text-muted-foreground/70">/ 100</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {isCognitive
              ? `${rightCount} of ${totalCount} questions right — a snapshot of this attempt.`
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
            aria-label={`Your score ${clampedScore.toFixed(0)} out of 100`}
          >
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ background: `linear-gradient(90deg, ${accent}99, ${accent})`, boxShadow: `0 0 20px ${accent}33` }}
              initial={{ width: 0 }}
              animate={{ width: `${clampedScore}%` }}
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
              animate={{ left: `${clampedScore}%`, opacity: 1 }}
              transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.25 }}
            >
              <div className="relative">
                <div className="absolute -inset-2 rounded-full opacity-20 blur-sm" style={{ background: accent }} />
                <div className="relative size-4 rounded-full border-[3px] border-card shadow-[0_1px_8px_rgba(0,0,0,0.14)]" style={{ background: accent }} />
              </div>
            </motion.div>
          </div>
          <div className="relative mt-3 flex justify-between px-0.5 text-[11px] tabular-nums text-muted-foreground/60">
            {ticks.map((tick) => <span key={tick}>{tick}</span>)}
          </div>
          {(topLabel || (bottomLabel && bottomLabel !== topLabel)) ? (
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {topLabel ? (
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full" style={{ background: accent }} />
                  Leading area <span className="font-medium text-foreground">{topLabel}</span>
                </span>
              ) : null}
              {bottomLabel && bottomLabel !== topLabel ? (
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-muted-foreground/35" />
                  Room to grow <span className="font-medium text-foreground">{bottomLabel}</span>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </motion.section>
  )
}
