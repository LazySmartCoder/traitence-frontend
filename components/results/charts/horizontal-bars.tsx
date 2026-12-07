"use client"

import { motion } from "motion/react"
import { CAUTION, type Orientation } from "@/lib/report-viz"

export interface BarDatum {
  label: string
  score: number
  orientation?: Orientation
}

export function HorizontalBars({ data, accent }: { data: BarDatum[]; accent: string }) {
  const sorted = [...data].sort((a, b) => b.score - a.score)
  return (
    <ul className="flex flex-col gap-4">
      {sorted.map((item, i) => {
        const color = item.orientation === "negative" ? CAUTION : accent
        return (
          <li key={item.label} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium">
                {item.label}
                {item.orientation === "negative" ? (
                  <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">endorsement</span>
                ) : null}
              </span>
              <span className="text-sm tabular-nums text-muted-foreground">{Math.round(item.score)}</span>
            </div>
            <div className="relative h-2.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(item.score, 2)}%` }}
                
                transition={{ delay: 0.1 + i * 0.06, type: "spring", stiffness: 70, damping: 16 }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
