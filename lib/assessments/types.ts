export type CategoryId =
  | "intelligence"
  | "personality"
  | "psychology"
  | "behaviour"
  | "mental-strength"

export interface Dimension {
  key: string
  label: string
  high: string
  low: string
  tip: string
}

export type LikertQ = { type: "likert"; dim: string; text: string; reverse?: boolean; options?: string[] }
export type McqQ = { type: "mcq"; dim: string; text: string; options: string[]; answer: number }
export type ChoiceQ = {
  type: "choice"
  text: string
  options: { label: string; scores: Record<string, number> }[]
}
export type OpenQ = { type: "open"; text: string; placeholder?: string; dim?: string }

export type QuestionInput = LikertQ | McqQ | ChoiceQ | OpenQ
export type Question = QuestionInput & { id: string }

export interface Assessment {
  slug: string
  title: string
  category: CategoryId
  tagline: string
  description: string
  basis?: string
  minutes: number
  seed: number
  dimensions: Dimension[]
  questions: Question[]
  questionCount?: number
}

type AssessmentInput = Omit<Assessment, "questions" | "minutes" | "questionCount"> & {
  questions: QuestionInput[]
  minutes?: number
  questionCount?: number
}

export function defineAssessment(input: AssessmentInput): Assessment {
  const questions = input.questions.map((q, i) => ({ ...q, id: `${input.slug}-${i + 1}` }))
  return {
    ...input,
    questions,
    minutes: input.minutes ?? Math.max(3, Math.ceil(questions.length * 0.45)),
    questionCount: input.questionCount ?? questions.length,
  }
}

export const L = (dim: string, text: string): LikertQ => ({ type: "likert", dim, text })
export const R = (dim: string, text: string): LikertQ => ({ type: "likert", dim, text, reverse: true })
export const M = (dim: string, text: string, options: string[], answer: number): McqQ => ({
  type: "mcq",
  dim,
  text,
  options,
  answer,
})
export const C = (text: string, options: [string, Record<string, number>][]): ChoiceQ => ({
  type: "choice",
  text,
  options: options.map(([label, scores]) => ({ label, scores })),
})
export const O = (text: string, placeholder?: string): OpenQ => ({ type: "open", text, placeholder })
