"use client"

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts"

export interface RadarDatum {
  label: string
  score: number
  previous?: number | null
}

export function TraitRadar({
  data,
  accent = "var(--primary)",
  soft = "var(--accent)",
}: {
  data: RadarDatum[]
  accent?: string
  soft?: string
}) {
  const padded: RadarDatum[] =
    data.length < 3
      ? [...data, ...Array.from({ length: 3 - data.length }, () => ({ label: "", score: 0 }))]
      : data
  const hasPrevious = padded.some((item) => typeof item.previous === "number")

  return (
    <figure className="h-72 w-full md:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={padded} outerRadius="72%" margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid stroke="var(--border)" strokeWidth={1} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <PolarAngleAxis
            dataKey="label"
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickFormatter={(value: string) => (value.length > 18 ? `${value.slice(0, 17)}…` : value)}
          />
          {hasPrevious ? (
            <Radar
              dataKey="previous"
              stroke="var(--muted-foreground)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="var(--muted)"
              fillOpacity={0.25}
              dot={false}
              isAnimationActive={false}
            />
          ) : null}
          <Radar
            dataKey="score"
            stroke={accent}
            strokeWidth={2}
            fill={soft}
            fillOpacity={0.75}
            dot={{ r: 4, fill: accent, strokeWidth: 0 }}
            isAnimationActive
            animationBegin={400}
            animationDuration={1400}
            animationEasing="ease-out"
          />
        </RadarChart>
      </ResponsiveContainer>
      <figcaption className="sr-only">
        Radar chart: {data.map((d) => `${d.label} ${d.score}`).join(", ")}
        {hasPrevious ? ". Dashed line shows your previous attempt." : ""}
      </figcaption>
    </figure>
  )
}
