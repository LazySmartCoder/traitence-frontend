"use client"

import { motion } from "motion/react"
import type { HeatCell, ResponseBucket } from "@/lib/report-viz"

const WIDTH = 720
const HEIGHT = 220
const PAD_X = 24
const PAD_Y = 28

type AnswerRhythmProps = {
  cells: HeatCell[]
  buckets: ResponseBucket[]
  accent: string
  soft: string
  objective: boolean
}

export function AnswerRhythm({ cells, buckets, accent, soft, objective }: AnswerRhythmProps) {
  const rows = buckets.filter((bucket) => bucket.answered > 0)
  if (!cells.length && !rows.length) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Question-level responses were not stored for this attempt, so this view is unavailable.
      </p>
    )
  }

  const points = cells.map((cell, index) => {
    const x = cells.length === 1 ? WIDTH / 2 : PAD_X + (index * (WIDTH - PAD_X * 2)) / (cells.length - 1)
    const raw = objective
      ? cell.correct === true ? 0.82 : cell.correct === false ? 0.24 : 0.08
      : cell.position ?? 0.5
    return { cell, x, y: yFor(raw), raw }
  })
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ")
  const first = cells[0]?.number ?? "1"
  const last = cells[cells.length - 1]?.number ?? first

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-2xl bg-background/70 p-3 md:p-5">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-52 w-full"
          role="img"
          aria-label={objective
            ? "The rhythm of answers you got right and answers to revisit, question by question"
            : "The rhythm of how strongly you leaned in each answer, question by question"}
        >
          {[0, 0.5, 1].map((value) => (
            <g key={value}>
              <line
                x1={PAD_X}
                x2={WIDTH - PAD_X}
                y1={yFor(value)}
                y2={yFor(value)}
                stroke="currentColor"
                strokeOpacity={0.12}
                strokeDasharray={value === 0.5 ? "4 6" : undefined}
              />
              <text x={4} y={yFor(value) - 4} className="fill-current text-[10px] opacity-50">
                {value === 1 ? "all-in" : value === 0.5 ? "middle" : "low-key"}
              </text>
            </g>
          ))}
          {points.length > 1 ? (
            <motion.path
              d={path}
              fill="none"
              stroke={accent}
              strokeOpacity={0.35}
              strokeWidth={2}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
            />
          ) : null}
          {points.map((point, index) => {
            const mix = Math.round(12 + point.raw * 78)
            const fill = objective
              ? point.cell.correct ? accent : "var(--secondary)"
              : `color-mix(in oklab, ${accent} ${mix}%, var(--muted))`
            return (
              <g key={`${point.cell.number}-${index}`}>
                <line
                  x1={point.x}
                  x2={point.x}
                  y1={HEIGHT - PAD_Y}
                  y2={point.y}
                  stroke="currentColor"
                  strokeOpacity={0.12}
                />
                <motion.circle
                  cx={point.x}
                  cy={point.y}
                  r={point.cell.answered ? 4.5 : 3.5}
                  fill={point.cell.answered ? fill : "transparent"}
                  stroke={point.cell.answered ? fill : accent}
                  strokeWidth={1.5}
                  strokeDasharray={point.cell.answered ? undefined : "3 3"}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(index * 0.012, 0.4), duration: 0.3 }}
                >
                  <title>{pointTitle(point.cell, objective)}</title>
                </motion.circle>
              </g>
            )
          })}
          <text x={PAD_X} y={HEIGHT - 6} className="fill-current text-[10px] opacity-50">Q{first}</text>
          <text x={WIDTH - PAD_X} y={HEIGHT - 6} textAnchor="end" className="fill-current text-[10px] opacity-50">Q{last}</text>
        </svg>
      </div>

      {rows.length ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            {objective ? (
              <>
                <Legend color="var(--secondary)" label="Good try / skipped" />
                <Legend color={accent} label="Got it right" />
              </>
            ) : (
              <>
                <Legend color="var(--secondary)" label="Low-key pick" />
                <Legend color={soft} label="Middle pick" />
                <Legend color={accent} label="All-in pick" />
              </>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {rows.map((bucket, index) => {
              const total = bucket.answered || 1
              const low = (bucket.low / total) * 100
              const mid = (bucket.mid / total) * 100
              const high = (bucket.high / total) * 100
              return (
                <div key={bucket.domain} className="rounded-2xl bg-background/70 p-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium">{bucket.label}</span>
                    <span className="text-[11px] tabular-nums text-muted-foreground">{bucket.answered}/{bucket.total} answered</span>
                  </div>
                  <div
                    className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-muted"
                    title={objective
                      ? `${bucket.low} to revisit, ${bucket.high} got it right of ${bucket.answered} answered`
                      : `${bucket.low} low-key, ${bucket.mid} middle, ${bucket.high} all-in of ${bucket.answered} answered`}
                  >
                    <motion.span style={{ backgroundColor: "var(--secondary)" }} initial={{ width: 0 }} animate={{ width: `${low}%` }} transition={{ delay: 0.05 + index * 0.05, duration: 0.6 }} />
                    {bucket.mid ? (
                      <motion.span style={{ backgroundColor: soft }} initial={{ width: 0 }} animate={{ width: `${mid}%` }} transition={{ delay: 0.1 + index * 0.05, duration: 0.6 }} />
                    ) : null}
                    <motion.span style={{ backgroundColor: accent }} initial={{ width: 0 }} animate={{ width: `${high}%` }} transition={{ delay: 0.15 + index * 0.05, duration: 0.6 }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function yFor(value: number) {
  return HEIGHT - PAD_Y - value * (HEIGHT - PAD_Y * 2)
}

function pointTitle(cell: HeatCell, objective: boolean) {
  const parts = [`Q${cell.number}`, cell.label]
  if (cell.selected) parts.push(`Picked ${cell.selected}`)
  if (objective) parts.push(cell.correct ? "Got it right" : cell.answered ? "Good try" : "Skipped")
  else if (cell.position !== null) parts.push(`Pick leaning ${Math.round(cell.position * 100)}%`)
  if (cell.time !== null) parts.push(`${cell.time}s`)
  return parts.join(" · ")
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
      {label}
    </span>
  )
}
