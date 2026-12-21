"use client"

import { motion } from "motion/react"
import type { ResponseBucket } from "@/lib/report-viz"

export function ResponseDistribution({
  buckets,
  accent,
  soft,
  objective = false,
}: {
  buckets: ResponseBucket[]
  accent: string
  soft: string
  objective?: boolean
}) {
  const rows = buckets.filter((bucket) => bucket.answered > 0)
  if (!rows.length) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Question-level responses were not stored for this attempt, so this view is unavailable.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        {objective ? (
          <>
            <Legend color="var(--secondary)" label="Good try / skipped" />
            <Legend color={accent} label="Got it right" />
          </>
        ) : (
          <>
            <Legend color="var(--secondary)" label="Lower option" />
            <Legend color={soft} label="Middle option" />
            <Legend color={accent} label="Higher option" />
          </>
        )}
      </div>
      <ul className="flex flex-col gap-3">
        {rows.map((bucket, i) => {
          const total = bucket.answered || 1
          const low = Math.round((bucket.low / total) * 100)
          const mid = Math.round((bucket.mid / total) * 100)
          const high = Math.max(0, 100 - low - mid)
          return (
            <li key={bucket.domain} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">{bucket.label}</span>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {bucket.answered}/{bucket.total} answered
                </span>
              </div>
              <div
                className="flex h-3 overflow-hidden rounded-full bg-muted"
                title={`Lower ${bucket.low}, middle ${bucket.mid}, higher ${bucket.high} of ${bucket.answered} answered`}
              >
                <motion.span
                  style={{ backgroundColor: "var(--secondary)" }}
                  initial={{ width: 0 }}
                  animate={{ width: `${low}%` }}
                  
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.6 }}
                />
                <motion.span
                  style={{ backgroundColor: soft }}
                  initial={{ width: 0 }}
                  animate={{ width: `${mid}%` }}
                  
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.6 }}
                />
                <motion.span
                  style={{ backgroundColor: accent }}
                  initial={{ width: 0 }}
                  animate={{ width: `${high}%` }}
                  
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6 }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
      {label}
    </span>
  )
}
