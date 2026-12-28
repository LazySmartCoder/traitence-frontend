"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { Assessment } from "@/lib/assessments"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { clearProgress, loadEmail, loadProgress, saveProgress, saveResult } from "@/lib/store"
import { API_BASE_URL } from "@/lib/api-config"
import { apiFetch } from "@/lib/api-client"
import { EndEarlyModal } from "./end-early-modal"

type IQQuestion = {
  number: number
  question: string
  type: string
  options: string[]
  answer?: string | number | null
  domain: string
  difficulty: string
  estimated_seconds: number
  weightage: number
  memorize_before?: { text: string; display_seconds: number }
}
type IQResponse = { module: string; title: string; duration_minutes: number | null; total_questions: number; questions: IQQuestion[] }

type RecallSpec = { len?: number; kind: "digits" | "letters" | "alnum" }

const KEY = (slug: string) => `traitence:iq-bank:${slug}`
const TIME_KEY = (slug: string) => `traitence:iq-times:${slug}`
const STIM_SECONDS = 10

function getRecallSpec(q: IQQuestion | undefined, questions: IQQuestion[]): RecallSpec | null {
  if (!q || (q.options && q.options.length > 0)) return null
  const ref = q.question.match(/shown before Question\s+(\d+)/i)
  const stim = ref ? questions.find((x) => x.number === Number(ref[1])) : undefined
  const sample = stim?.memorize_before?.text?.trim() || ""
  const kind: RecallSpec["kind"] = !sample
    ? "alnum"
    : /^\d+$/.test(sample)
      ? "digits"
      : /^[A-Za-z]+$/.test(sample)
        ? "letters"
        : "alnum"
  const len = sample.length || undefined
  return { len, kind }
}

function normalizeRecallInput(value: string, spec: RecallSpec | null) {
  let v = value.toUpperCase()
  if (spec?.kind === "digits") v = v.replace(/[^0-9]/g, "")
  else if (spec?.kind === "letters") v = v.replace(/[^A-Z]/g, "")
  else v = v.replace(/[^A-Z0-9]/g, "")
  if (spec?.len) v = v.slice(0, spec.len)
  return v
}

export function IntelligenceCognitiveRunner({ assessment }: { assessment: Assessment }) {
  const { slug } = assessment
  const code = moduleCodeForSlug(slug) ?? slug
  const router = useRouter()
  const [data, setData] = useState<IQResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [notice] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [times, setTimes] = useState<Record<number, number>>({})
  const [input, setInput] = useState("")
  const [phase, setPhase] = useState<"memorize" | "question">("question")
  const [stimLeft, setStimLeft] = useState(STIM_SECONDS)
  const [submitting, setSubmitting] = useState(false)
  const [submitErr, setSubmitErr] = useState<string | null>(null)
  const [endEarlyOpen, setEndEarlyOpen] = useState(false)
  const enteredAt = useRef<number>(Date.now())
  const advancingRef = useRef(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        let json: IQResponse | null = null
        const variantRaw = typeof window !== "undefined" ? window.localStorage.getItem(`traitence:iq-variant:${slug}`) : null
        if (variantRaw) {
          try { json = JSON.parse(variantRaw) as IQResponse } catch { json = null }
        }
        if (!json) {
          try {
            const variantRes = await apiFetch(`/assessments/IQ/variant/`)
            const variantJson = await variantRes.json().catch(() => null)
            if (variantRes.ok && variantJson?.questions) {
              json = variantJson as IQResponse
              try { window.localStorage.setItem(`traitence:iq-variant:${slug}`, JSON.stringify(json)) } catch {}
            }
          } catch {}
          if (!json) {
            const res = await fetch(`${API_BASE_URL}/api/IQ`, { cache: "no-store" })
            const fetched = await res.json()
            if (!res.ok) throw new Error((fetched as any)?.detail || `Failed to load (${res.status})`)
            json = fetched as IQResponse
          }
        }
        if (!mounted || !json) return
        setData(json)
        // silent fallback to base questions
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
  const recallSpec = useMemo(() => getRecallSpec(q, data?.questions ?? []), [q, data])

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

  useEffect(() => () => clearTimeout(advanceTimer.current), [])
  useEffect(() => {
    advancingRef.current = false
    const raw = answers[q?.number ?? -1] ?? ""
    setInput(normalizeRecallInput(raw, getRecallSpec(q, data?.questions ?? [])))
    enteredAt.current = Date.now()
  }, [q?.number, data])

  const answeredCount = useMemo(() => Object.values(answers).filter((v) => String(v ?? "").trim() !== "").length, [answers])
  const draftAnsweredCount = useMemo(() => {
    const next = { ...answers }
    if (q) {
      const val = q.options?.length ? (answers[q.number] ?? "") : input.trim()
      if (val) next[q.number] = val
    }
    return Object.values(next).filter((v) => String(v ?? "").trim() !== "").length
  }, [answers, input, q])

  const recordTime = (num: number) => {
    const delta = Math.max(0, (Date.now() - enteredAt.current) / 1000)
    setTimes((prev) => ({ ...prev, [num]: Math.round(((prev[num] || 0) + delta) * 10) / 10 }))
  }

  const finish = async (finalAnswers: Record<number, string>, finalTimes: Record<number, number>) => {
    setSubmitting(true)
    setSubmitErr(null)
    try {
      const email = loadEmail() || ""
      const question_payload = (data?.questions || []).map((qq) => ({
        number: qq.number,
        question: qq.question,
        options: qq.options,
        answer: qq.answer,
        memorize_before: qq.memorize_before,
      }))
      const res = await apiFetch("/assessments/iq/submit/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          module_id: "IQ",
          module_name: data?.title || "Are You Actually Intelligent?",
          answers: finalAnswers,
          response_times: finalTimes,
          questions: question_payload,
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
        report: json.report ?? null,
        reportId: json.report_id ?? null,
        reportUid: json.report_uid ?? null,
        archetype: json.report?.archetype ?? null,
        historical_figure: json.report?.historical_figure ?? null,
        scoreId: json.score_id ?? null,
      }
      saveResult(slug, resultPayload as any)
      window.localStorage.setItem(`traitence:iq-result:${slug}`, JSON.stringify(json))
      window.localStorage.removeItem(KEY(slug))
      window.localStorage.removeItem(TIME_KEY(slug))
      clearProgress(slug)
      router.replace(`/assessments/${code}/results`)
    } catch (e: any) {
      advancingRef.current = false
      clearTimeout(advanceTimer.current)
      setSubmitErr(e.message || "Could not submit assessment")
      setSubmitting(false)
    }
  }

  const openEndEarly = useCallback(() => {
    if (!q || submitting || phase !== "question") return
    clearTimeout(advanceTimer.current)
    advancingRef.current = false
    recordTime(q.number)
    enteredAt.current = Date.now()
    setEndEarlyOpen(true)
  }, [q, submitting, phase])

  const closeEndEarly = useCallback(() => {
    setEndEarlyOpen(false)
    enteredAt.current = Date.now()
  }, [])

  const buildPartialPayload = () => {
    const finalAnswers = { ...answers }
    if (q) {
      const val = q.options?.length ? (answers[q.number] ?? "") : input.trim()
      if (val) finalAnswers[q.number] = val
    }
    return { finalAnswers, finalTimes: { ...times } }
  }

  const handleEndEarlySaveAndExit = () => {
    const { finalAnswers, finalTimes } = buildPartialPayload()
    try {
      window.localStorage.setItem(KEY(slug), JSON.stringify({ answers: finalAnswers, index }))
      window.localStorage.setItem(TIME_KEY(slug), JSON.stringify(finalTimes))
    } catch {}
    saveProgress(slug, { answers: finalAnswers as any, index, updatedAt: Date.now() })
    setEndEarlyOpen(false)
    router.push(`/assessments/${code}`)
  }

  const handleEndEarlyProceed = () => {
    const { finalAnswers, finalTimes } = buildPartialPayload()
    clearTimeout(advanceTimer.current)
    advancingRef.current = false
    setEndEarlyOpen(false)
    setAnswers(finalAnswers)
    setTimes(finalTimes)
    void finish(finalAnswers, finalTimes)
  }

  const advance = useCallback((selectedVal?: string) => {
    if (!q || submitting || endEarlyOpen || phase !== "question" || advancingRef.current) return
    advancingRef.current = true
    const val = selectedVal ?? (q.options?.length ? (answers[q.number] ?? "") : input.trim())
    const nextAnswers = val ? { ...answers, [q.number]: val } : { ...answers }
    if (val) setAnswers(nextAnswers)
    const delta = Math.max(0, (Date.now() - enteredAt.current) / 1000)
    const nextTimes = { ...times, [q.number]: Math.round(((times[q.number] || 0) + delta) * 10) / 10 }
    setTimes(nextTimes)
    advanceTimer.current = setTimeout(() => {
      if (index + 1 >= total) {
        void finish(nextAnswers, nextTimes)
        return
      }
      setIndex((i) => i + 1)
    }, 280)
  }, [q, submitting, endEarlyOpen, phase, answers, input, times, index, total, finish])
  const goNext = useCallback(() => advance(), [advance])
  const goBack = useCallback(() => {
    if (endEarlyOpen) return
    const wasAdvancing = advancingRef.current
    clearTimeout(advanceTimer.current)
    advancingRef.current = false
    if (q && !wasAdvancing) recordTime(q.number)
    setIndex((i) => Math.max(0, i - 1))
  }, [endEarlyOpen, q])

  const currentAnswered = q
    ? q.options?.length
      ? !!answers[q.number]
      : recallSpec?.len
        ? input.length === recallSpec.len
        : input.trim().length > 0
    : false

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (loading || err || submitting || endEarlyOpen || !q || phase !== "question") return
      const target = e.target
      if (target instanceof HTMLElement && (target.isContentEditable || target.tagName === "TEXTAREA" || target.tagName === "INPUT")) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (q.options?.length && e.key.length === 1) {
        const n = Number.parseInt(e.key, 10)
        if (!Number.isNaN(n) && n >= 1 && n <= q.options.length) { advance(q.options[n - 1]); return }
        const letter = e.key.toUpperCase().charCodeAt(0) - 65
        if (letter >= 0 && letter < q.options.length) { advance(q.options[letter]); return }
      }

      if ((e.key === "Enter" || e.key === "ArrowRight") && currentAnswered) {
        e.preventDefault()
        goNext()
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        goBack()
      }
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [loading, err, submitting, endEarlyOpen, q, phase, currentAnswered, goNext, goBack, advance])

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
                      <button key={i} type="button" role="radio" aria-checked={isSel} onClick={() => advance(opt)}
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
                  <label className="block px-5 pt-4 text-xs font-medium text-muted-foreground">
                    {recallSpec ? `Type your answer (${recallSpec.len ?? ""} ${recallSpec.kind === "digits" ? "digits" : recallSpec.kind === "letters" ? "letters" : "characters"})` : "Type your answer"}
                  </label>
                  <input
                    value={input}
                    onChange={(e) => setInput(normalizeRecallInput(e.target.value, recallSpec))}
                    onKeyDown={(e) => { if (e.key === "Enter" && currentAnswered && !endEarlyOpen) goNext() }}
                    autoFocus
                    maxLength={recallSpec?.len}
                    inputMode={recallSpec?.kind === "digits" ? "numeric" : "text"}
                    autoCapitalize={recallSpec ? "characters" : undefined}
                    autoCorrect={recallSpec ? "off" : undefined}
                    spellCheck={recallSpec ? false : undefined}
                    placeholder={recallSpec?.len ? `${recallSpec.len} characters` : "Your answer"}
                    className="block w-full bg-transparent px-5 pb-5 pt-3 text-xl font-medium uppercase tracking-[0.2em] outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/50"
                  />
                </div>
              )}
              {notice && <p className="text-sm text-amber-700">{notice}</p>}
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
        <p className="hidden md:block text-xs text-muted-foreground">
          {submitting
            ? "Saving your responses..."
            : q?.options?.length
              ? "Press 1-9 or A-F to answer · advances automatically · ← back"
              : "Type your answer · Enter to continue · ← back"}
        </p>
        {!loading && !err && phase !== "memorize" && (
          <div className="flex items-center gap-2">
            {!q?.options?.length && (
              <button type="button" onClick={goNext} disabled={!currentAnswered || submitting || endEarlyOpen} className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background disabled:opacity-30">
                {submitting ? "Preparing report..." : index + 1 === total ? "Finish" : "Next"} {index + 1 === total ? <Check className="size-4" /> : <ArrowRight className="size-4" />}
              </button>
            )}
            <button type="button" onClick={openEndEarly} disabled={submitting}
              className="cursor-pointer rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-30">
              End Early
            </button>
          </div>
        )}
      </footer>

      <EndEarlyModal
        open={endEarlyOpen}
        answeredCount={draftAnsweredCount}
        total={total}
        submitting={submitting}
        onClose={closeEndEarly}
        onSaveAndExit={handleEndEarlySaveAndExit}
        onProceed={handleEndEarlyProceed}
      />

      <AnimatePresence>{submitting && <ReportComposer code="IQ" />}</AnimatePresence>
    </div>
  )
}

function ReportComposer({ code }: { code: string }) {
  const steps = [
    "Scoring your answers",
    "Analysing response pacing",
    "Building your cognitive profile",
    "Saving your report",
  ]
  const [step, setStep] = useState(0)
  const seed = useMemo(() => code.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 97, [code])

  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 2600)
    return () => clearInterval(t)
  }, [steps.length])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-foreground px-6 text-background"
      role="status"
      aria-live="polite"
    >
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-30" />
      <motion.div
        initial={{ scale: 0.4, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 12 }}
        className="relative size-44 md:size-52"
      >
        <MorphBlob seed={seed} duration={2.4} className="absolute inset-0 size-full" />
        <MorphBlob seed={seed + 7} duration={3} fill="none" stroke="var(--accent)" className="absolute -inset-6 size-[calc(100%+3rem)]" />
      </motion.div>
      <div className="relative flex max-w-md flex-col items-center gap-3 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-lg font-medium md:text-xl"
          >
            {steps[step]}.
          </motion.p>
        </AnimatePresence>
        <p className="text-sm leading-relaxed text-background/60">
          Your personalised {code} report is being generated with TraitenceAI. This can take a moment. You can leave this page anytime - we&apos;ll email your report when it&apos;s ready.
        </p>
        <Link
          href="/ai"
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:scale-[1.02] hover:bg-accent/90"
        >
          Try TraitenceAI
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
       
      </div>
    </motion.div>
  )
}
