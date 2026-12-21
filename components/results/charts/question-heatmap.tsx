"use client"

import { motion } from "motion/react"
import type { HeatCell } from "@/lib/report-viz"

export function QuestionHeatmap({ cells, accent }: { cells: HeatCell[]; accent: string }) {
  if (!cells.length) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Question-level responses were not stored for this attempt, so this view is unavailable.
      </p>
    )
  }
  const objective = cells.some((cell) => cell.correct !== null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
        {objective ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: accent }} aria-hidden="true" />
              Got it right
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] border border-border bg-secondary" aria-hidden="true" />
              Good try / skipped
            </span>
          </>
        ) : (
          <>
            <span>Lower option</span>
            <span
              className="h-2 w-24 rounded-full"
              style={{ background: `linear-gradient(90deg, var(--muted), ${accent})` }}
              aria-hidden="true"
            />
            <span>Higher option</span>
          </>
        )}
      </div>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(15px, 1fr))" }}
        role="list"
        aria-label="Per-question response map"
      >
        {cells.map((cell, i) => {
          const background = cellBackground(cell, accent, objective)
          return (
            <motion.span
              key={cell.number}
              role="listitem"
              title={cellTitle(cell)}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              
              transition={{ delay: Math.min(i * 0.01, 0.5), duration: 0.25 }}
              className="aspect-square rounded-[3px] border border-border/40"
              style={background}
            />
          )
        })}
      </div>
    </div>
  )
}

function cellBackground(cell: HeatCell, accent: string, objective: boolean) {
  if (!cell.answered) {
    return { backgroundColor: "transparent", borderStyle: "dashed" as const }
  }
  if (objective) {
    return cell.correct
      ? { backgroundColor: accent, borderColor: accent }
      : { backgroundColor: "var(--secondary)" }
  }
  const position = cell.position ?? 0.5
  const percent = Math.round(12 + position * 78)
  return { backgroundColor: `color-mix(in oklab, ${accent} ${percent}%, var(--muted))` }
}

function cellTitle(cell: HeatCell) {
  const parts = [`Q${cell.number}`, cell.label]
  if (cell.selected) parts.push(`Selected: ${cell.selected}`)
  if (cell.correct !== null) parts.push(cell.correct ? "Got it right" : "Good try")
  else if (cell.position !== null) parts.push(`Option position ${Math.round(cell.position * 100)}%`)
  if (cell.time !== null) parts.push(`${cell.time}s`)
  if (cell.question) parts.push(cell.question)
  return parts.join(" · ")
}
