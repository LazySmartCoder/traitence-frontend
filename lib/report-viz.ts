export type Orientation = "positive" | "negative" | "neutral"

export interface ModuleVizConfig {
  accent: string
  soft: string
  emphasis: "radar" | "bars" | "spectrum"
}

export const CAUTION = "#8a5a3c"

const FOREST: ModuleVizConfig = { accent: "#244b37", soft: "#bce8a3", emphasis: "radar" }
const TEAL: ModuleVizConfig = { accent: "#235752", soft: "#bfe1da", emphasis: "radar" }
const OLIVE: ModuleVizConfig = { accent: "#4a5d2f", soft: "#dbe7c4", emphasis: "bars" }
const MOSS: ModuleVizConfig = { accent: "#3c5a3a", soft: "#d3e6c8", emphasis: "spectrum" }
const CLAY: ModuleVizConfig = { accent: "#6b4a3f", soft: "#e6cdc2", emphasis: "bars" }
const SLATE: ModuleVizConfig = { accent: "#3f5b4a", soft: "#cfe3d8", emphasis: "bars" }

const DEFAULT_VIZ: ModuleVizConfig = FOREST

export const MODULE_VIZ: Record<string, ModuleVizConfig> = {
  PA: { ...MOSS, emphasis: "spectrum" },
  CLO: { ...OLIVE, emphasis: "spectrum" },
  PSY: { ...MOSS },
  DPT: { ...CLAY },
  EQ: { ...TEAL },
  SQ: { ...FOREST, emphasis: "bars" },
  CQ: { ...OLIVE },
  DMA: { ...SLATE, emphasis: "bars" },
  BA: { ...SLATE },
  CA: { ...SLATE, emphasis: "spectrum" },
  MR: { ...TEAL, emphasis: "spectrum" },
  SM: { ...FOREST, emphasis: "bars" },
  DSC: { ...OLIVE },
  CSE: { ...MOSS },
  FA: { ...TEAL, emphasis: "bars" },
  RI: { ...TEAL },
  LP: { ...SLATE },
  EM: { ...OLIVE },
  AM: { ...MOSS },
  MI: { ...TEAL },
  SS: { ...CLAY, emphasis: "bars" },
  AC: { ...SLATE, emphasis: "bars" },
  MD: { ...FOREST },
  CE: { ...CLAY },
  EC: { ...MOSS, emphasis: "bars" },
  AU: { ...TEAL, emphasis: "spectrum" },
  RF: { ...OLIVE, emphasis: "radar" },
}

export function vizConfigFor(code: string): ModuleVizConfig {
  return MODULE_VIZ[(code || "").toUpperCase()] ?? DEFAULT_VIZ
}

const NEGATIVE_DOMAINS: Record<string, string[]> = {
  PA: ["neuroticism"],
  DPT: ["strategic_manipulation", "entitlement_and_admiration", "callousness_and_disregard"],
  SS: ["status_comparison", "external_validation"],
  AU: ["approval_dependence"],
  RF: ["avoidance_tendency"],
}

const NEUTRAL_DOMAINS: Record<string, string[]> = {
  PA: ["openness", "conscientiousness", "extraversion", "agreeableness"],
  CLO: ["work_life_integration", "autonomy_orientation", "stability_orientation"],
  AM: ["external_recognition_orientation"],
  PSY: ["uncertainty_comfort"],
  MR: ["flexible_goals"],
  SS: ["recognition_orientation", "material_status"],
  CE: ["comparison_sensitivity", "envy_awareness"],
  AU: ["social_adaptation"],
  RF: ["risk_tolerance", "fear_awareness"],
}

const BIPOLAR_DOMAINS: Record<string, string[]> = {
  PA: ["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"],
  CLO: ["work_life_integration", "autonomy_orientation", "stability_orientation"],
  AM: ["external_recognition_orientation"],
  PSY: ["uncertainty_comfort"],
  MR: ["flexible_goals"],
}

function includesCode(map: Record<string, string[]>, code: string, domain: string) {
  return (map[(code || "").toUpperCase()] ?? []).includes(domain)
}

export function orientationFor(code: string, domain: string): Orientation {
  if (includesCode(NEGATIVE_DOMAINS, code, domain)) return "negative"
  if (includesCode(NEUTRAL_DOMAINS, code, domain)) return "neutral"
  return "positive"
}

export function isBipolar(code: string, domain: string) {
  return includesCode(BIPOLAR_DOMAINS, code, domain)
}

export interface RawDimension {
  key: string
  label: string
  score: number
  band: string
}

export interface ReportDimension {
  domain?: string
  label?: string
  orientation?: Orientation
  bipolar?: boolean
  poles?: { low?: string; high?: string }
}

export interface ModuleParameter {
  domain?: string
  label?: string
  low?: string
  high?: string
  action?: string
}

export interface VizDimension extends RawDimension {
  orientation: Orientation
  bipolar: boolean
  poles: { low?: string; high?: string }
}

function normalizeKey(value: string) {
  return (value || "").toLowerCase().replace(/[-\s]+/g, "_")
}

export function buildVizDimensions(
  resultDimensions: RawDimension[],
  reportDimensions: ReportDimension[],
  parameters: ModuleParameter[],
  code: string,
): VizDimension[] {
  return (resultDimensions || []).map((dim) => {
    const report =
      reportDimensions.find(
        (item) =>
          (item.domain && item.domain === dim.key) ||
          (item.label && normalizeKey(item.label) === normalizeKey(dim.label)),
      ) ?? {}
    const param =
      parameters.find(
        (item) =>
          (item.domain && item.domain === dim.key) ||
          (item.label && normalizeKey(item.label) === normalizeKey(dim.label)),
      ) ?? {}
    return {
      ...dim,
      orientation: report.orientation ?? orientationFor(code, dim.key),
      bipolar: report.bipolar ?? isBipolar(code, dim.key),
      poles: report.poles ?? { low: param.low, high: param.high },
    }
  })
}

export interface PerQuestion {
  number?: number | string
  question?: string
  options?: string[]
  option_scores?: (number | null)[] | null
  domain?: string
  difficulty?: string
  user_answer?: string | null
  response_time_seconds?: number | null
  selected_score?: number | null
  min_score?: number | null
  max_score?: number | null
  correct?: boolean
  correct_answer?: string | null
}

export interface ResolvedResponse {
  position: number | null
  index: number | null
  rawScore: number | null
  min: number | null
  max: number | null
  answered: boolean
  attempted: boolean
  correct: boolean | null
}

export function resolveResponse(q: PerQuestion): ResolvedResponse {
  const options = Array.isArray(q.options) ? q.options : []
  const answer = q.user_answer
  const answered = answer !== null && answer !== undefined && String(answer).trim() !== ""
  const correct = typeof q.correct === "boolean" ? q.correct : null
  let index: number | null = null
  if (answered) {
    const found = options.indexOf(String(answer))
    index = found === -1 ? null : found
  }

  const scores = Array.isArray(q.option_scores)
    ? q.option_scores.filter((value): value is number => typeof value === "number")
    : []
  let min: number | null = scores.length ? Math.min(...scores) : null
  let max: number | null = scores.length ? Math.max(...scores) : null
  if (min === null && typeof q.min_score === "number") min = q.min_score
  if (max === null && typeof q.max_score === "number") max = q.max_score

  let rawScore: number | null = null
  if (index !== null && Array.isArray(q.option_scores)) {
    const value = q.option_scores[index]
    rawScore = typeof value === "number" ? value : null
  } else if (typeof q.selected_score === "number") {
    rawScore = q.selected_score
  }

  let position: number | null = null
  if (rawScore !== null && min !== null && max !== null) {
    position = max === min ? 0.5 : (rawScore - min) / (max - min)
  } else if (index !== null && options.length > 1) {
    position = index / (options.length - 1)
  }

  return { position, index, rawScore, min, max, answered, attempted: answered, correct }
}

export interface ResponseBucket {
  domain: string
  label: string
  low: number
  mid: number
  high: number
  answered: number
  total: number
}

export function buildResponseBuckets(questions: PerQuestion[], dimensions: VizDimension[]): ResponseBucket[] {
  const labels = new Map(dimensions.map((dim) => [dim.key, dim.label]))
  const buckets = new Map<string, ResponseBucket>()
  for (const q of questions) {
    const domain = q.domain || "general"
    const bucket =
      buckets.get(domain) ??
      ({
        domain,
        label: labels.get(domain) ?? domain.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        low: 0,
        mid: 0,
        high: 0,
        answered: 0,
        total: 0,
      } satisfies ResponseBucket)
    bucket.total += 1
    if (q.correct !== undefined) {
      if (typeof q.correct === "boolean") {
        bucket.answered += 1
        if (q.correct) bucket.high += 1
        else bucket.low += 1
      }
    } else {
      const { position, answered } = resolveResponse(q)
      if (answered) {
        bucket.answered += 1
        if (position === null) bucket.mid += 1
        else if (position >= 0.66) bucket.high += 1
        else if (position <= 0.34) bucket.low += 1
        else bucket.mid += 1
      }
    }
    buckets.set(domain, bucket)
  }
  const ordered: ResponseBucket[] = []
  for (const dim of dimensions) {
    const bucket = buckets.get(dim.key)
    if (bucket) ordered.push(bucket)
    buckets.delete(dim.key)
  }
  for (const bucket of buckets.values()) ordered.push(bucket)
  return ordered
}

export interface HeatCell {
  number: string
  domain: string
  label: string
  position: number | null
  answered: boolean
  correct: boolean | null
  selected: string | null
  question: string
  time: number | null
}

export function buildHeatCells(questions: PerQuestion[]): HeatCell[] {
  return questions.map((q, index) => {
    const resolved = resolveResponse(q)
    return {
      number: String(q.number ?? index + 1),
      domain: q.domain || "general",
      label: (q.domain || "general").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      position: resolved.position,
      answered: resolved.answered,
      correct: resolved.correct,
      selected: q.user_answer ?? null,
      question: q.question ?? "",
      time: q.response_time_seconds ?? null,
    }
  })
}

export interface HistoryPoint {
  completedAt: number
  overall: number
  dimensions: Record<string, number>
}
