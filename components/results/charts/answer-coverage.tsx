"use client"

import { motion } from "motion/react"
import type { ResponseBucket } from "@/lib/report-viz"

export function AnswerCoverage({ buckets, accent, soft }: { buckets: ResponseBucket[]; accent: string; soft: string }) {
  const rows = buckets.filter((bucket) => bucket.total > 0)
  const total = rows.reduce((sum, bucket) => sum + bucket.total, 0)
  const answered = rows.reduce((sum, bucket) => sum + bucket.answered, 0)
  if (!rows.length || !total) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Question-level responses were not stored for this attempt, so this view is unavailable.
      </p>
    )
  }

  const percent = Math.round((answered / total) * 100)
  const radius = 64
  const circumference = 2 * Math.PI * radius
  const headline = percent === 100 ? "Full house — you answered every question." : percent >= 75 ? "Nice showing up — most questions have your answer." : "You gave this a real go, with a few blanks along the way."

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-8">
        <div className="relative size-40 shrink-0">
          <svg viewBox="0 0 160 160" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--muted)" strokeWidth="12" />
            <motion.circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={accent}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - answered / total) }}
              transition={{ duration: 1.1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-semibold tabular-nums tracking-tight">{percent}%</span>
            <span className="text-xs text-muted-foreground">answered</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-lg font-medium">{answered} of {total} questions answered</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{headline}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">This is only about showing up. Blanks are not wrong answers, and it says nothing about your ability.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((bucket, index) => {
          const share = (bucket.answered / bucket.total) * 100
          return (
            <div key={bucket.domain} className="rounded-2xl bg-background/70 p-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">{bucket.label}</span>
                <span className="text-[11px] tabular-nums text-muted-foreground">{bucket.answered}/{bucket.total}</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: share >= 100 ? accent : soft }}
                  initial={{ width: 0 }}
                  animate={{ width: `${share}%` }}
                  transition={{ delay: 0.05 + index * 0.05, duration: 0.6 }}
                />
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-xs text-muted-foreground">Each bar is one dimension. A full bar means you answered every question in that area.</p>
    </div>
  )
}
