import type { Assessment } from "./assessments"

export type Answer = number | string
export type Answers = Record<string, Answer>

export interface DimensionScore {
  key: string
  label: string
  score: number
  band: "high" | "balanced" | "low"
}

export interface AssessmentResult {
  slug: string
  completedAt: number
  overall: number
  scoreId?: number | null
  reportId?: number | null
  reportUid?: string | null
  correct?: { right: number; total: number }
  dimensions: DimensionScore[]
  reflections: { question: string; answer: string }[]
}

export function bandFor(score: number): DimensionScore["band"] {
  if (score >= 67) return "high"
  if (score <= 40) return "low"
  return "balanced"
}

export function scoreAssessment(a: Assessment, answers: Answers): AssessmentResult {
  const earned: Record<string, number> = {}
  const possible: Record<string, number> = {}
  const add = (dim: string, e: number, p: number) => {
    earned[dim] = (earned[dim] ?? 0) + e
    possible[dim] = (possible[dim] ?? 0) + p
  }
  let right = 0
  let total = 0
  const reflections: AssessmentResult["reflections"] = []

  for (const q of a.questions) {
    const value = answers[q.id]
    if (q.type === "likert") {
      if (typeof value !== "number") continue
      const v = q.reverse ? 6 - value : value
      add(q.dim, (v - 1) / 4, 1)
    } else if (q.type === "mcq") {
      total += 1
      const isRight = value === q.answer
      if (isRight) right += 1
      add(q.dim, isRight ? 1 : 0, 1)
    } else if (q.type === "choice") {
      const dims = new Set(q.options.flatMap((o) => Object.keys(o.scores)))
      const chosen = typeof value === "number" ? q.options[value] : undefined
      for (const dim of dims) {
        const max = Math.max(...q.options.map((o) => o.scores[dim] ?? 0))
        add(dim, chosen?.scores[dim] ?? 0, max)
      }
    } else if (q.type === "open") {
      if (typeof value === "string" && value.trim()) {
        reflections.push({ question: q.text, answer: value.trim() })
      }
    }
  }

  const dimensions = a.dimensions.map((d) => {
    const p = possible[d.key] ?? 0
    const score = p > 0 ? Math.round((100 * (earned[d.key] ?? 0)) / p) : 50
    return { key: d.key, label: d.label, score, band: bandFor(score) }
  })
  const overall = total
    ? Math.round((100 * right) / total)
    : Math.round(dimensions.reduce((s, d) => s + d.score, 0) / dimensions.length)

  return {
    slug: a.slug,
    completedAt: Date.now(),
    overall,
    correct: total ? { right, total } : undefined,
    dimensions,
    reflections,
  }
}
