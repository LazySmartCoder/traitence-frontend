export type IQOption = { label: string; text: string }
export type IQStimulus = { id: string; kind: string; text: string; display_seconds: number; context?: string }
export type IQQuestion = {
  code: string
  dimension: string
  weight: number
  prompt: string
  response_kind: "mcq" | "integer" | "digits_4" | "digits_5" | "digits_6" | "phrase" | "text"
  options: IQOption[]
  image?: string | null
  image_url?: string | null
}
export type IQQuestionPayload =
  | { attempt_id: string; phase: "stimulus"; stimulus: IQStimulus; question_index: number; total_questions: number }
  | { attempt_id: string; phase: "question"; question: IQQuestion; question_index: number; total_questions: number; progress: { answered: number; total: number } }
  | { detail: string; done?: boolean; status?: string; current_index?: number }

const BASE = process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "") || "http://localhost:8000"

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as any)?.detail || `Request failed (${res.status})`)
  return data as T
}

export const iqApi = {
  base: BASE,
  info: () => api<any>("/intelligence-cognitive/info"),
  bank: () => api<any>("/intelligence-cognitive/bank"),
  start: () => api<{ attempt_id: string; total_questions: number; current_index: number }>("/intelligence-cognitive/start", { method: "POST" }),
  question: (attemptId: string) => api<IQQuestionPayload>(`/intelligence-cognitive/${attemptId}/question`),
  stimulusSeen: (attemptId: string, stimulusId: string) => api<any>(`/intelligence-cognitive/${attemptId}/stimulus-seen`, { method: "POST", body: JSON.stringify({ stimulus_id: stimulusId }) }),
  answer: (attemptId: string, payload: { question_code: string; answer: string | number }) => api<any>(`/intelligence-cognitive/${attemptId}/answer`, { method: "POST", body: JSON.stringify(payload) }),
  submit: (attemptId: string) => api<any>(`/intelligence-cognitive/${attemptId}/submit`, { method: "POST" }),
  result: (attemptId: string) => api<any>(`/intelligence-cognitive/${attemptId}/result`),
}
