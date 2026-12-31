"use client"

import { motion } from "motion/react"
import type { VizDimension } from "@/lib/report-viz"

export function StrengthGapChart({
  dimensions,
  accent,
  soft,
}: {
  dimensions: VizDimension[]
  accent: string
  soft: string
}) {
  const ordered = [...dimensions].sort((a, b) => b.score - a.score)
  if (ordered.length < 2) return null
  const split = Math.max(1, Math.ceil(ordered.length / 2))
  const strengths = ordered.slice(0, split)
  const gaps = ordered.slice(split).reverse()
  const spread = Math.round(ordered[0].score - ordered[ordered.length - 1].score)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Strongest vs. development areas</span>
        <span className="rounded-full bg-background px-3 py-1 font-medium tabular-nums">
          {spread}-point spread
        </span>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Column title="Your strongest" items={strengths} color={accent} />
        <Column title="Where to focus" items={gaps} color={soft} />
      </div>
    </div>
  )
}

function Column({
  title,
  items,
  color,
}: {
  title: string
  items: VizDimension[]
  color: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-background/70 p-4">
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="flex flex-col gap-3">
        {items.map((dim, i) => (
          <li key={dim.key} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm">{dim.label}</span>
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {Math.round(dim.score)}/100
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full"
                style={{ backgroundColor: color }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(100, dim.score))}%` }}
                transition={{ delay: 0.05 + i * 0.06, duration: 0.6 }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
