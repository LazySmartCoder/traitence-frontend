"use client"

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts"

export function TraitRadar({ data }: { data: { label: string; score: number }[] }) {
  const padded = data.length < 3 ? [...data, ...Array.from({ length: 3 - data.length }, () => ({ label: "", score: 0 }))] : data
  return (
    <figure className="h-72 w-full md:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={padded} outerRadius="72%" margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid stroke="var(--border)" strokeWidth={1} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <PolarAngleAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Radar
            dataKey="score"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="var(--accent)"
            fillOpacity={0.75}
            dot={{ r: 4, fill: "var(--primary)", strokeWidth: 0 }}
            isAnimationActive
            animationBegin={400}
            animationDuration={1400}
            animationEasing="ease-out"
          />
        </RadarChart>
      </ResponsiveContainer>
      <figcaption className="sr-only">
        Radar chart: {data.map((d) => `${d.label} ${d.score}`).join(", ")}
      </figcaption>
    </figure>
  )
}
