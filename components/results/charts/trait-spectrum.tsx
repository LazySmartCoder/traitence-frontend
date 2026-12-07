"use client"

import { motion } from "motion/react"
import { CAUTION, type Orientation } from "@/lib/report-viz"

export interface SpectrumItem {
  label: string
  score: number
  poles: { low?: string; high?: string }
  orientation: Orientation
}

export function TraitSpectrum({ items, accent }: { items: SpectrumItem[]; accent: string }) {
  return (
    <div className="flex flex-col gap-6">
      {items.map((item, i) => {
        const color = item.orientation === "negative" ? CAUTION : accent
        const clamped = Math.min(100, Math.max(0, item.score))
        return (
          <div key={item.label} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium">{item.label}</span>
              <span className="text-xs tabular-nums text-muted-foreground">{Math.round(item.score)}/100</span>
            </div>
            <div className="relative h-8">
              <div
                className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full"
                style={{ background: `linear-gradient(90deg, var(--muted), ${color})` }}
                aria-hidden="true"
              />
              <motion.div
                className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card"
                style={{ left: `${clamped}%`, backgroundColor: color, boxShadow: "0 1px 5px rgba(0,0,0,0.22)" }}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                
                transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 220, damping: 20 }}
                aria-hidden="true"
              />
            </div>
            <div className="flex justify-between gap-4 text-[11px] leading-snug text-muted-foreground">
              <span className="max-w-[46%]">{item.poles.low}</span>
              <span className="max-w-[46%] text-right">{item.poles.high}</span>
            </div>
            {item.orientation === "negative" ? (
              <p className="text-[11px] leading-snug text-muted-foreground">
                Higher scores reflect more endorsement; the useful direction is awareness and management, not
                amplification.
              </p>
            ) : item.orientation === "neutral" ? (
              <p className="text-[11px] leading-snug text-muted-foreground">
                Both ends are legitimate; the aim is an intentional fit, not a better score.
              </p>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
