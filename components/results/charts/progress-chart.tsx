"use client"

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { HistoryPoint } from "@/lib/report-viz"

export function ProgressChart({
  history,
  labels,
  accent,
}: {
  history: HistoryPoint[]
  labels: Record<string, string>
  accent: string
}) {
  if (history.length < 2) return null
  const ordered = [...history].sort((a, b) => a.completedAt - b.completedAt)
  const first = ordered[0]
  const latest = ordered[ordered.length - 1]
  const data = ordered.map((point) => ({
    when: new Date(point.completedAt).toLocaleDateString(undefined, { day: "numeric", month: "short" }),
    overall: Math.round(point.overall),
  }))

  const changed = Object.keys(latest.dimensions)
    .filter((key) => typeof first.dimensions[key] === "number")
    .map((key) => ({
      key,
      label: labels[key] ?? key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      from: first.dimensions[key],
      to: latest.dimensions[key],
      delta: latest.dimensions[key] - first.dimensions[key],
    }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))

  return (
    <div className="flex flex-col gap-5">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="when"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                color: "var(--foreground)",
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              formatter={(value) => [`${value}/100`, "Overall"]}
            />
            <Line
              type="monotone"
              dataKey="overall"
              stroke={accent}
              strokeWidth={2.5}
              dot={{ r: 4, fill: accent, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
              isAnimationActive
              animationDuration={1200}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {changed.length ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Change since first attempt
          </p>
          <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {changed.map((item) => {
              const rounded = Math.round(item.delta)
              const arrow = rounded > 0 ? "↑" : rounded < 0 ? "↓" : "→"
              return (
                <li key={item.key} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="tabular-nums">
                    {Math.round(item.from)} → {Math.round(item.to)}{" "}
                    <span className="text-muted-foreground">
                      ({arrow} {Math.abs(rounded)})
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="text-[11px] leading-snug text-muted-foreground">
            These are descriptive changes between your own attempts, not a standardized comparison.
          </p>
        </div>
      ) : null}
    </div>
  )
}
