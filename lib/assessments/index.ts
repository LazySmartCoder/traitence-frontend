import { behaviour } from "./behaviour"
import { character } from "./character"
import { intelligence } from "./intelligence"
import { mentalStrength } from "./mental-strength"
import { personality } from "./personality"
import { psychology } from "./psychology"
import type { Assessment, CategoryId } from "./types"

export type { Assessment, CategoryId, Dimension, Question } from "./types"

export const categories: { id: CategoryId; label: string; blurb: string }[] = [
  { id: "intelligence", label: "Intelligence", blurb: "Reasoning, numbers, language and spatial thought." },
  { id: "personality", label: "Personality", blurb: "Traits, values, energy and creative style." },
  { id: "psychology", label: "Psychology", blurb: "Emotion, attachment, stress and self-worth." },
  { id: "behaviour", label: "Behaviour", blurb: "Decisions, communication, habits and conflict." },
  { id: "mental-strength", label: "Mental Strength", blurb: "Resilience, mindset, focus and grit." },
]

export const assessments: Assessment[] = [
  ...intelligence,
  ...personality,
  ...psychology,
  ...behaviour,
  ...mentalStrength,
  ...character,
]

export function getAssessment(slug: string) {
  return assessments.find((a) => a.slug === slug)
}

const sourceSlugs: Record<string, string> = {
  "logical-reasoning": "iq",
  "numerical-reasoning": "psychological-profile",
  "verbal-insight": "social-intelligence",
  "pattern-spatial": "creative-intelligence",
  "big-five": "personality",
  "social-energy": "leadership",
  "values-compass": "career-life",
  "creative-style": "entrepreneurial-mindset",
  "emotional-intelligence": "emotional-intelligence",
  "attachment-style": "relationship-intelligence",
  "stress-response": "stress-management",
  "self-worth": "confidence",
  "decision-making": "decision-making",
  "communication-style": "behavioural",
  "habits-discipline": "discipline",
  "conflict-style": "dark-personality",
  "resilience": "mental-resilience",
  "growth-mindset": "character",
  "focus-attention": "focus-attention",
  "grit": "ambition-motivation",
}

/** Maps a frontend assessment slug to its source module slug in the database. */
export function sourceSlugFor(slug: string) {
  return sourceSlugs[slug] ?? slug
}

export function categoryLabel(id: CategoryId) {
  return categories.find((c) => c.id === id)?.label ?? id
}

export function questionTypeSummary(a: Assessment) {
  const types = new Set(a.questions.map((q) => q.type))
  const labels: string[] = []
  if (types.has("mcq")) labels.push("Puzzles")
  if (types.has("likert")) labels.push("Scales")
  if (types.has("choice")) labels.push("Scenarios")
  if (types.has("open")) labels.push("Reflection")
  return labels
}
