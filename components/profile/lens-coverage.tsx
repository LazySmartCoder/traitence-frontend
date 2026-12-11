"use client"

import Link from "next/link"
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts"

export interface LensCoverageItem {
  id: string
  label: string
  done: number
  total: number
  score: number
}

export function LensCoverage({ items }: { items: LensCoverageItem[] }) {
  const total = items.reduce((sum, item) => sum + item.total, 0)
  const done = items.reduce((sum, item) => sum + item.done, 0)
  const overall = total ? Math.round((done / total) * 100) : 0

  return (
    <div className="flex h-full flex-col rounded-3xl bg-card p-6 lg:col-span-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Lens coverage</h2>
          <p className="mt-1 text-sm text-muted-foreground">How much of each lens you&apos;ve explored.</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium tabular-nums text-secondary-foreground">
          {done} of {total} assessments
        </span>
      </div>

      <div className="mt-4 min-w-0">
        <figure className="mx-auto h-72 min-w-0 w-full max-w-2xl sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={items} outerRadius="66%" margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis
                dataKey="label"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickLine={false}
              />
              <PolarRadiusAxis
                domain={[0, 100]}
                tickCount={5}
                tick={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, "Coverage"]}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: "12px",
                  color: "var(--foreground)",
                }}
                labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
              />
              <Radar
                dataKey="score"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="var(--accent)"
                fillOpacity={0.4}
                dot={{ r: 3, fill: "var(--primary)", strokeWidth: 0 }}
                isAnimationActive
                animationDuration={800}
              />
            </RadarChart>
          </ResponsiveContainer>
          <figcaption className="sr-only">
            Lens coverage radar: {items.map((item) => `${item.label} ${item.score}%`).join(", ")}.
          </figcaption>
        </figure>
      </div>

      <p className="sr-only">
        Overall lens coverage {overall} percent, {done} of {total} assessments completed.
      </p>
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <span>Coverage updates as you complete more assessments.</span>
          <Link href="/assessments" className="font-medium text-primary underline-offset-4 hover:underline">
            Explore lenses
          </Link>
        </div>
      </div>
    </div>
  )
}
