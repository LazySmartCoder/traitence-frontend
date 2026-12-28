"use client"

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts"

export interface RadarDatum {
  label: string
  score: number
  previous?: number | null
}

const SMALL_WORDS = new Set(["and", "or", "of", "the", "to", "in", "on", "for", "with", "by", "at", "a", "an"])

function formatRadarLabel(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => (i > 0 && SMALL_WORDS.has(word.toLowerCase()) ? word.toLowerCase() : word))
    .join(" ")
}

function wrapRadarLabel(label: string, maxChars = 14): string[] {
  const words = label.split(/\s+/).filter(Boolean)
  if (!words.length) return [""]
  const lines: string[] = []
  let current = words[0]
  for (const word of words.slice(1)) {
    if (`${current} ${word}`.length <= maxChars) {
      current = `${current} ${word}`
    } else {
      lines.push(current)
      current = word
    }
  }
  lines.push(current)
  return lines
}

function RadarTick(props: any) {
  const { cx = 0, cy = 0, radius = 0, payload } = props
  const rawLabel = typeof payload?.value === "string" ? payload.value : ""
  if (!rawLabel) return null

  const label = formatRadarLabel(rawLabel)
  const lines = wrapRadarLabel(label)
  const coordinate = Number(payload?.coordinate ?? 0)
  const rad = (-coordinate * Math.PI) / 180
  const labelRadius = Number(radius) + 26
  const x = Number(cx) + labelRadius * Math.cos(rad)
  const y = Number(cy) + labelRadius * Math.sin(rad)
  const cos = Math.cos(rad)
  const textAnchor = Math.abs(cos) < 0.35 ? "middle" : cos > 0 ? "start" : "end"
  const lineHeight = 13
  const firstDy = -((lines.length - 1) * lineHeight) / 2

  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      dominantBaseline="central"
      fill="var(--muted-foreground)"
      fontSize={11}
      fontWeight={500}
    >
      <title>{label}</title>
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i === 0 ? firstDy : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  )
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
    <figure className="h-80 w-full md:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={padded} outerRadius="56%" margin={{ top: 26, right: 36, bottom: 26, left: 36 }}>
          <PolarGrid stroke="var(--border)" strokeWidth={1} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <PolarAngleAxis
            dataKey="label"
            tick={<RadarTick />}
            tickLine={false}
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
        Radar chart: {data.map((d) => `${formatRadarLabel(d.label)} ${d.score}`).join(", ")}
        {hasPrevious ? ". Dashed line shows your previous attempt." : ""}
      </figcaption>
    </figure>
  )
}
