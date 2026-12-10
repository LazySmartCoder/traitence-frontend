"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { Assessment } from "@/lib/assessments"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { clearProgress, loadEmail, loadProgress, saveProgress, saveResult } from "@/lib/store"
import { API_BASE_URL } from "@/lib/api-config"
import { apiFetch } from "@/lib/api-client"

type IQQuestion = {
  number: number
  question: string
  type: string
  options: string[]
  domain: string
  difficulty: string
  estimated_seconds: number
  weightage: number
  memorize_before?: { text: string; display_seconds: number }
}
type IQResponse = { module: string; title: string; duration_minutes: number | null; total_questions: number; questions: IQQuestion[] }

const KEY = (slug: string) => `traitence:iq-bank:${slug}`
const TIME_KEY = (slug: string) => `traitence:iq-times:${slug}`
const STIM_SECONDS = 10

export function IntelligenceCognitiveRunner({ assessment }: { assessment: Assessment }) {
  const { slug } = assessment
  const code = moduleCodeForSlug(slug) ?? slug
  const router = useRouter()
  const [data, setData] = useState<IQResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [times, setTimes] = useState<Record<number, number>>({})
  const [input, setInput] = useState("")
  const [phase, setPhase] = useState<"memorize" | "question">("question")
  const [stimLeft, setStimLeft] = useState(STIM_SECONDS)
  const [submitting, setSubmitting] = useState(false)
  const [submitErr, setSubmitErr] = useState<string | null>(null)
  const enteredAt = useRef<number>(Date.now())

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/IQ`, { cache: "no-store" })
        const json = await res.json()
        if (!res.ok) throw new Error(json?.detail || `Failed to load (${res.status})`)
        if (!mounted) return
        setData(json)
        const savedRaw = typeof window !== "undefined" ? window.localStorage.getItem(KEY(slug)) : null
        const saved = savedRaw ? JSON.parse(savedRaw) : null
        const timeRaw = typeof window !== "undefined" ? window.localStorage.getItem(TIME_KEY(slug)) : null
        const savedTimes = timeRaw ? JSON.parse(timeRaw) : null
        const storeP = loadProgress(slug)
        const source = saved || (storeP ? { answers: storeP.answers, index: storeP.index } : null)
        if (source) {
          setAnswers((source.answers || {}) as Record<number, string>)
          setIndex(Math.min(source.index || 0, (json.questions?.length || 1) - 1))
        }
        if (savedTimes && typeof savedTimes === "object") setTimes(savedTimes as Record<number, number>)
      } catch (e: any) {
        if (mounted) setErr(e.message || "Failed to load questions")
      } finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [slug])

  const q = data?.questions[index]
  const total = data?.questions.length ?? 0

  // persist
  useEffect(() => {
    if (!data || submitting) return
    window.localStorage.setItem(KEY(slug), JSON.stringify({ answers, index }))
    window.localStorage.setItem(TIME_KEY(slug), JSON.stringify(times))
    saveProgress(slug, { answers: answers as any, index, updatedAt: Date.now() })
  }, [answers, index, times, data, submitting, slug])

  // memorize screen
  useLayoutEffect(() => {
    if (!q?.memorize_before) { setPhase("question"); return }
    setStimLeft(STIM_SECONDS)
    setPhase("memorize")
  }, [q?.number])

  useEffect(() => {
    if (phase !== "memorize") return
    if (stimLeft <= 0) { setPhase("question"); enteredAt.current = Date.now(); return }
    const t = setInterval(() => setStimLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [phase, stimLeft])

  useEffect(() => { setInput(answers[q?.number ?? -1] ?? ""); enteredAt.current = Date.now() }, [q?.number])

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers])

  const recordTime = (num: number) => {
    const delta = Math.max(0, (Date.now() - enteredAt.current) / 1000)
    setTimes((prev) => ({ ...prev, [num]: Math.round(((prev[num] || 0) + delta) * 10) / 10 }))
  }

  const commit = (val: string) => {
    if (!q) return
    setAnswers((a) => ({ ...a, [q.number]: val }))
  }

  const finish = async (finalAnswers: Record<number, string>, finalTimes: Record<number, number>) => {
    setSubmitting(true)
    setSubmitErr(null)
    try {
      const email = loadEmail() || ""
      const res = await apiFetch("/assessments/iq/submit/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          module_id: "IQ",
          module_name: data?.title || "Intelligence & Cognitive Ability",
          answers: finalAnswers,
          response_times: finalTimes,
          memory_responses: {},
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.detail || `Could not save results (${res.status})`)

      // persist for the results UI
      const resultPayload = {
        slug,
        completedAt: Date.now(),
        overall: Math.round(json?.result?.overall?.weighted_cognitive_score ?? 0),
        dimensions: Object.entries(json?.result?.domains || {}).map(([key, v]: any) => ({
          key,
          label: v.label,
          score: Math.round(v.score ?? 0),
          band: (v.score ?? 0) >= 67 ? "high" : (v.score ?? 0) <= 40 ? "low" : "balanced",
        })),
        reflections: [],
        iq: json.result,
        scoreId: json.score_id ?? null,
      }
      saveResult(slug, resultPayload as any)
      window.localStorage.setItem(`traitence:iq-result:${slug}`, JSON.stringify(json))
      window.localStorage.removeItem(KEY(slug))
      window.localStorage.removeItem(TIME_KEY(slug))
      clearProgress(slug)
      router.replace(`/assessments/${code}/results`)
    } catch (e: any) {
      setSubmitErr(e.message || "Could not submit assessment")
      setSubmitting(false)
    }
  }

  const goNext = () => {
    if (!q || submitting) return
    const val = q.options?.length ? (answers[q.number] ?? "") : input.trim()
    const nextAnswers = val ? { ...answers, [q.number]: val } : { ...answers }
    if (val) commit(val)
    const delta = Math.max(0, (Date.now() - enteredAt.current) / 1000)
    const nextTimes = { ...times, [q.number]: Math.round(((times[q.number] || 0) + delta) * 10) / 10 }
    setTimes(nextTimes)
    if (index + 1 >= total) {
      void finish(nextAnswers, nextTimes)
      return
    }
    setIndex((i) => i + 1)
  }
  const goBack = () => { if (q) recordTime(q.number); setIndex((i) => Math.max(0, i - 1)) }

  const currentAnswered = q ? (q.options?.length ? !!answers[q.number] : input.trim().length > 0 || !!answers[q.number]) : false

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-24 size-[34rem] opacity-60 md:-right-24 md:size-[44rem]">
        <MorphBlob seed={assessment.seed * 31 + index} breathe={false} className="size-full" />
      </div>
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 pt-5">
        <Link href={`/assessments/${code}`} className="flex items-center gap-2 rounded-full bg-card/80 py-2 pl-2 pr-4 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
          <span className="flex size-7 items-center justify-center rounded-full bg-background"><X className="size-4" aria-hidden="true" /></span>
          Save & exit
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden sm:inline text-muted-foreground">{data?.title || "IQ Assessment"}</span>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-5 w-full max-w-4xl px-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>{answeredCount} / {total} answered</span>
          <span>{total} questions</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: total ? `${((index + (submitting ? 1 : 0)) / total) * 100}%` : "0%" }} />
        </div>
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-4 text-muted-foreground">
              <MorphBlob seed={assessment.seed} className="size-14" />
              <p>Loading questions.</p>
            </motion.div>
          ) : err ? (
            <motion.div key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-border bg-card p-6">
              <p className="text-sm text-red-600">{err}</p>
              <p className="mt-2 text-xs text-muted-foreground">Make sure the backend is running and NEXT_PUBLIC_API_BASE points to it.</p>
            </motion.div>
          ) : q ? (
            q.memorize_before && phase === "memorize" ? (
              <motion.section key={`${q.number}-memorize`} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 220, damping: 28 }} className="flex flex-col items-center gap-8 text-center">
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">Memorize</span>
                <p className="max-w-md text-balance text-lg text-muted-foreground">Remember this number. You&apos;ll be asked about it on the next screen.</p>
                <div className="w-full rounded-3xl border border-border bg-card px-6 py-14">
                  <p className="text-5xl font-semibold tabular-nums tracking-[0.2em] md:text-7xl">{q.memorize_before.text}</p>
                </div>
                <div className="flex w-full max-w-sm flex-col gap-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all duration-1000 ease-linear" style={{ width: `${(stimLeft / STIM_SECONDS) * 100}%` }} />
                  </div>
                  <p className="text-sm text-muted-foreground">Revealing the question in <span className="font-semibold tabular-nums text-foreground">{stimLeft}s</span></p>
                </div>
              </motion.section>
            ) : (
            <motion.section key={q.number} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: "spring", stiffness: 220, damping: 28 }} className="flex flex-col gap-8">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold tabular-nums">{String(index + 1).padStart(2, "0")}<span className="text-muted-foreground"> / {String(total).padStart(2, "0")}</span></span>
                <span className="h-px w-8 bg-border" aria-hidden="true" />
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground capitalize">{q.domain.replaceAll("_", " ")}</span>
              </div>

              <h1 className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-4xl">{q.question}</h1>

              {q.options && q.options.length > 0 ? (
                <div role="radiogroup" aria-label={q.question} className="grid w-full gap-3 sm:grid-cols-2">
                  {q.options.map((opt, i) => {
                    const label = String.fromCharCode(65 + i)
                    const isSel = answers[q.number] === opt
                    return (
                      <button key={i} type="button" role="radio" aria-checked={isSel} onClick={() => { commit(opt); }}
                        className={cn("group relative flex min-h-14 items-center gap-4 rounded-2xl border p-4 text-left transition-colors", isSel ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground/30")}>
                        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold", isSel ? "bg-accent text-accent-foreground" : "bg-background text-muted-foreground")}>
                          {isSel ? <Check className="size-4" /> : label}
                        </span>
                        <span className="text-base leading-snug">{opt}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-border bg-card">
                  <label className="block px-5 pt-4 text-xs font-medium text-muted-foreground">Type your answer</label>
                  <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && input.trim()) goNext() }} autoFocus
                    placeholder="Your answer" className="block w-full bg-transparent px-5 pb-5 pt-3 text-xl font-medium outline-none placeholder:text-muted-foreground/50" />
                </div>
              )}
              {submitErr && <p className="text-sm text-red-600">{submitErr}</p>}
            </motion.section>
            )
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 pb-6">
        <button type="button" onClick={goBack} disabled={index === 0 || loading || !!err || submitting || phase === "memorize"} className="flex items-center gap-2 rounded-full px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:opacity-30">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </button>
        <p className="hidden md:block text-xs text-muted-foreground">{submitting ? "Calculating your results..." : `${total} questions`}</p>
        {!loading && !err && phase !== "memorize" && (
          <button type="button" onClick={goNext} disabled={!currentAnswered || submitting} className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background disabled:opacity-30">
            {submitting ? "Saving..." : index + 1 === total ? "Finish" : "Next"} {index + 1 === total ? <Check className="size-4" /> : <ArrowRight className="size-4" />}
          </button>
        )}
      </footer>
    </div>
  )
}
