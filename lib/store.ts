"use client"

import { useMemo, useSyncExternalStore } from "react"
import type { Answers, AssessmentResult } from "./scoring"

export interface Progress {
  answers: Answers
  index: number
  updatedAt: number
}

const PREFIX = "traitence:v1"
const progressKey = (slug: string) => `${PREFIX}:progress:${slug}`
const resultKey = (slug: string) => `${PREFIX}:result:${slug}`
const historyKey = (slug: string) => `${PREFIX}:history:${slug}`
const submissionKey = (slug: string) => `${PREFIX}:submission:${slug}`
const receiptKey = (slug: string) => `${PREFIX}:receipt:${slug}`
const paymentKey = (slug: string) => `${PREFIX}:payment:${slug}`
const EMAIL_KEY = `${PREFIX}:email`
const SESSION_KEY = `${PREFIX}:session`

export interface ResultSnapshot {
  completedAt: number
  overall: number
  dimensions: { key: string; label: string; score: number }[]
}

export interface Session {
  email: string
  token: string
  createdAt: number
  expiresAt: number
}

export interface SubmissionPayload {
  moduleSlug: string
  sourceSlug: string
  moduleTitle: string
  answers: Answers
  result: AssessmentResult
  completedAt: number
}

export interface PaymentReceipt {
  orderId: string
  paymentId: string
  email: string
  paidAt: number
  purchaseId: number | string | null
}

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

function read(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be unavailable (private mode / quota); the session still works in memory.
  }
  emit()
}

function parse<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function useKey<T>(key: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  )
  return useMemo(() => parse<T>(raw), [raw])
}

export const useProgress = (slug: string) => useKey<Progress>(progressKey(slug))
export const useResult = (slug: string) => useKey<AssessmentResult>(resultKey(slug))
export const useResultHistory = (slug: string) =>
  useKey<ResultSnapshot[]>(historyKey(slug))

export function useAllRecords(slugs: string[]) {
  const joined = useSyncExternalStore(
    subscribe,
    () => slugs.map((s) => `${read(progressKey(s)) ?? ""}\u0000${read(resultKey(s)) ?? ""}`).join("\u0001"),
    () => "",
  )
  return useMemo(() => {
    const map: Record<string, { progress: Progress | null; result: AssessmentResult | null }> = {}
    const parts = joined ? joined.split("\u0001") : []
    slugs.forEach((s, i) => {
      const [p, r] = (parts[i] ?? "\u0000").split("\u0000")
      map[s] = { progress: parse<Progress>(p || null), result: parse<AssessmentResult>(r || null) }
    })
    return map
  }, [joined, slugs])
}

export const loadProgress = (slug: string) => parse<Progress>(read(progressKey(slug)))
export const saveProgress = (slug: string, p: Progress) => write(progressKey(slug), p)
export const clearProgress = (slug: string) => write(progressKey(slug), null)

export const loadResultHistory = (slug: string): ResultSnapshot[] => {
  const parsed = parse<ResultSnapshot[]>(read(historyKey(slug)))
  return Array.isArray(parsed) ? parsed : []
}

function appendResultHistory(slug: string, r: AssessmentResult) {
  if (!r || typeof r.completedAt !== "number") return
  const snapshot: ResultSnapshot = {
    completedAt: r.completedAt,
    overall: typeof r.overall === "number" ? r.overall : 0,
    dimensions: (r.dimensions || []).map((d) => ({ key: d.key, label: d.label, score: d.score })),
  }
  const existing = loadResultHistory(slug).filter((item) => item.completedAt !== snapshot.completedAt)
  write(historyKey(slug), [...existing, snapshot].slice(-20))
}

export function saveResult(slug: string, r: AssessmentResult) {
  write(resultKey(slug), r)
  appendResultHistory(slug, r)
}

export const saveSubmissionPayload = (slug: string, p: SubmissionPayload) =>
  write(submissionKey(slug), p)
export const loadSubmissionPayload = (slug: string) =>
  parse<SubmissionPayload>(read(submissionKey(slug)))

export const clearSubmissionReceipt = (slug: string) => write(receiptKey(slug), null)

export const savePaymentReceipt = (slug: string, r: PaymentReceipt) =>
  write(paymentKey(slug), r)
export const loadPaymentReceipt = (slug: string) =>
  parse<PaymentReceipt>(read(paymentKey(slug)))
export const clearPaymentReceipt = (slug: string) => write(paymentKey(slug), null)

export const loadEmail = () => parse<string>(read(EMAIL_KEY))
export const saveEmail = (email: string) => write(EMAIL_KEY, email)
export const clearEmail = () => write(EMAIL_KEY, null)

function isValidSession(session: Session | null): session is Session {
  return Boolean(session?.email && session?.token && session.expiresAt > Date.now())
}

export function loadSession(): Session | null {
  const session = parse<Session>(read(SESSION_KEY))
  if (!isValidSession(session)) {
    if (session) write(SESSION_KEY, null)
    return null
  }
  return session
}

export function saveSession(session: Session) {
  write(SESSION_KEY, session)
  saveEmail(session.email)
}

export const clearSession = () => write(SESSION_KEY, null)

export function useSession() {
  const session = useKey<Session>(SESSION_KEY)
  return isValidSession(session) ? session : null
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}
