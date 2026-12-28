"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { MorphBlob } from "@/components/morph-blob"
import { clearProgress, loadEmail, loadProgress, saveProgress, saveResult } from "@/lib/store"
import { API_BASE_URL } from "@/lib/api-config"
import { apiFetch } from "@/lib/api-client"
import { useAuth } from "@/lib/auth"
import { AssessmentBreak } from "./assessment-break"
import { LikertScale } from "./likert-scale"
import { EndEarlyModal } from "./end-early-modal"

type Q = {
  number: number
  question: string
  type: string
  options: string[]
  domain: string
  difficulty: string
}
type BankResponse = { module: string; title: string; duration_minutes: number | null; total_questions: number; questions: Q[] }

const LETTERS = ["A", "B", "C", "D", "E", "F"]
const BREAK_AFTER = 15
const MAX_SCALE_OPTIONS = 5

function sharedOptionScale(questions: Q[]): Map<string, string[]> {
  const counts = new Map<string, number>()
  const visible = new Map<string, string[]>()
  for (const item of questions) {
    const opts = (item.options || []).slice(0, MAX_SCALE_OPTIONS)
    if (opts.length !== MAX_SCALE_OPTIONS) continue
    const key = opts.join("\u0000")
    counts.set(key, (counts.get(key) || 0) + 1)
    if (!visible.has(key)) visible.set(key, opts)
  }
  const shared = new Map<string, string[]>()
  for (const [key, count] of counts) {
    if (count >= 2) shared.set(key, visible.get(key)!)
  }
  return shared
}

export function ModuleRunner({ code, name, slug }: { code: string; name: string; slug: string }) {
  const router = useRouter()
  const { user, refresh } = useAuth()
  const storageKey = `traitence:bank:${code}`
  const timeKey = `traitence:bank-time:${code}`
  const [data, setData] = useState<BankResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [notice] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [times, setTimes] = useState<Record<number, number>>({})
  const [input, setInput] = useState("")
  const [dir, setDir] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [submitErr, setSubmitErr] = useState<string | null>(null)
  const [endEarlyOpen, setEndEarlyOpen] = useState(false)
  const [phase, setPhase] = useState<"questions" | "break">("questions")
  const [breakDone, setBreakDone] = useState(false)
  const enteredAt = useRef<number>(Date.now())
  const advancingRef = useRef(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        let json: BankResponse | null = null
        const variantRaw = typeof window !== "undefined" ? window.localStorage.getItem(`traitence:bank-variant:${code}`) : null
        if (variantRaw) {
          try { json = JSON.parse(variantRaw) as BankResponse } catch { json = null }
        }
        if (!json) {
          try {
            const variantRes = await apiFetch(`/assessments/${code}/variant/`)
            const variantJson = await variantRes.json().catch(() => null)
            if (variantRes.ok && variantJson?.questions) {
              json = variantJson as BankResponse
              try { window.localStorage.setItem(`traitence:bank-variant:${code}`, JSON.stringify(json)) } catch {}
            }
          } catch {}
          if (!json) {
            const res = await fetch(`${API_BASE_URL}/api/${code}`, { cache: "no-store" })
            const fetched = await res.json()
            if (!res.ok) throw new Error((fetched as any)?.detail || `Failed to load (${res.status})`)
            json = fetched as BankResponse
          }
        }
        if (!mounted || !json) return
        setData(json)
        // silent fallback to base questions
        const savedRaw = typeof window !== "undefined" ? window.localStorage.getItem(storageKey) : null
        const saved = savedRaw ? JSON.parse(savedRaw) : null
        const savedTime = typeof window !== "undefined" ? window.localStorage.getItem(timeKey) : null
        const storeP = loadProgress(slug)
        const source = saved || (storeP ? { answers: storeP.answers, index: storeP.index } : null)
        if (source) {
          setAnswers((source.answers || {}) as Record<number, string>)
          setIndex(Math.min(source.index || 0, (json.questions?.length || 1) - 1))
          if ((source.index || 0) >= BREAK_AFTER) setBreakDone(true)
        }
        if (savedTime) setTimes(JSON.parse(savedTime))
      } catch (e: any) {
        if (mounted) setErr(e.message || "Failed to load questions")
      } finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [code, slug, storageKey, timeKey])

  const q = data?.questions[index]
  const total = data?.questions.length ?? 0
  const sharedScales = useMemo(() => sharedOptionScale(data?.questions || []), [data])
  const scaleOptions = useMemo(() => {
    if (!q) return null
    const opts = (q.options || []).slice(0, MAX_SCALE_OPTIONS)
    if (opts.length !== MAX_SCALE_OPTIONS) return null
    return sharedScales.get(opts.join("\u0000")) ?? null
  }, [q, sharedScales])
  const scaleValue = scaleOptions ? scaleOptions.indexOf(answers[q?.number ?? -1] ?? "") + 1 || undefined : undefined

  useEffect(() => {
    if (!data || submitting) return
    window.localStorage.setItem(storageKey, JSON.stringify({ answers, index }))
    window.localStorage.setItem(timeKey, JSON.stringify(times))
    saveProgress(slug, { answers: answers as any, index, updatedAt: Date.now() })
  }, [answers, index, times, data, submitting, slug, storageKey, timeKey])

  useEffect(() => () => clearTimeout(advanceTimer.current), [])
  useEffect(() => { advancingRef.current = false; setInput(answers[q?.number ?? -1] ?? ""); enteredAt.current = Date.now() }, [q?.number])

  const answeredCount = useMemo(() => Object.values(answers).filter((v) => String(v ?? "").trim() !== "").length, [answers])
  const draftAnsweredCount = useMemo(() => {
    const next = { ...answers }
    if (q) {
      const val = scaleOptions
        ? scaleOptions.includes(answers[q.number] ?? "") ? answers[q.number] : ""
        : q.options?.length ? (answers[q.number] ?? "") : input.trim()
      if (val) next[q.number] = val
    }
    return Object.values(next).filter((v) => String(v ?? "").trim() !== "").length
  }, [answers, input, q, scaleOptions])
  const recordTime = (num: number) => {
    const delta = Math.max(0, (Date.now() - enteredAt.current) / 1000)
    setTimes((prev) => ({ ...prev, [num]: Math.round(((prev[num] || 0) + delta) * 10) / 10 }))
  }

  const finish = async (finalAnswers: Record<number, string>, finalTimes: Record<number, number>) => {
    setSubmitting(true); setSubmitErr(null)
    try {
      const email = loadEmail() || ""
      const question_payload = (data?.questions || []).map((qq) => ({ number: qq.number, question: qq.question }))
      const res = await apiFetch(`/assessments/submit/${code}/`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, module_id: code, module_name: name, answers: finalAnswers, response_times: finalTimes, questions: question_payload }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.detail || `Could not save results (${res.status})`)
      const resultPayload = {
        slug,
        completedAt: Date.now(),
        overall: Math.round(json?.result?.overall?.score ?? 0),
        dimensions: Object.entries(json?.result?.domains || {}).map(([key, v]: any) => ({
          key, label: v.label || key, score: Math.round(v.score ?? 0),
          band: (v.score ?? 0) >= 67 ? "high" : (v.score ?? 0) <= 40 ? "low" : "balanced",
        })),
        reflections: [],
        moduleResult: json.result,
        report: json.report ?? null,
        reportId: json.report_id ?? null,
        reportUid: json.report_uid ?? null,
        scoreId: json.score_id ?? null,
        questions: data?.questions ?? [],
        answers: finalAnswers,
      }
      saveResult(slug, resultPayload as any)
      window.localStorage.setItem(`traitence:module-result:${code}`, JSON.stringify(json))
      window.localStorage.removeItem(storageKey); window.localStorage.removeItem(timeKey); clearProgress(slug)
      await refresh()
      router.replace(`/assessments/${code}/results`)
    } catch (e: any) {
      advancingRef.current = false
      clearTimeout(advanceTimer.current)
      setSubmitErr(e.message || "Could not submit assessment")
      setSubmitting(false)
    }
  }

  const openEndEarly = useCallback(() => {
    if (!q || submitting || phase !== "questions") return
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
      const val = scaleOptions
        ? scaleOptions.includes(answers[q.number] ?? "") ? answers[q.number] : ""
        : q.options?.length ? (answers[q.number] ?? "") : input.trim()
      if (val) finalAnswers[q.number] = val
    }
    return { finalAnswers, finalTimes: { ...times } }
  }

  const handleEndEarlySaveAndExit = () => {
    const { finalAnswers, finalTimes } = buildPartialPayload()
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ answers: finalAnswers, index }))
      window.localStorage.setItem(timeKey, JSON.stringify(finalTimes))
    } catch {}
    saveProgress(slug, { answers: finalAnswers as any, index, updatedAt: Date.now() })
    setEndEarlyOpen(false)
    router.push("/assessments")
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
    if (!q || submitting || endEarlyOpen || phase !== "questions" || advancingRef.current) return
    advancingRef.current = true
    const val = selectedVal ?? (scaleOptions
      ? scaleOptions.includes(answers[q.number] ?? "") ? answers[q.number] : ""
      : q.options?.length ? (answers[q.number] ?? "") : input.trim())
    const nextAnswers = val ? { ...answers, [q.number]: val } : { ...answers }
    if (val) setAnswers(nextAnswers)
    const delta = Math.max(0, (Date.now() - enteredAt.current) / 1000)
    const nextTimes = { ...times, [q.number]: Math.round(((times[q.number] || 0) + delta) * 10) / 10 }
    setTimes(nextTimes)
    saveProgress(slug, { answers: nextAnswers as any, index, updatedAt: Date.now() })
    advanceTimer.current = setTimeout(() => {
      if (index + 1 === BREAK_AFTER && total > BREAK_AFTER && !breakDone) {
        if (user) {
          setBreakDone(true)
        } else {
          setDir(1); setPhase("break"); return
        }
      }
      if (index + 1 >= total) { void finish(nextAnswers, nextTimes); return }
      setDir(1); setIndex((i) => i + 1)
    }, 280)
  }, [q, submitting, endEarlyOpen, phase, answers, input, times, slug, index, total, breakDone, user, finish, scaleOptions])
  const goNext = useCallback(() => advance(), [advance])
  const goBack = useCallback(() => {
    if (phase !== "questions" || endEarlyOpen) return
    const wasAdvancing = advancingRef.current
    clearTimeout(advanceTimer.current)
    advancingRef.current = false
    if (q && !wasAdvancing) recordTime(q.number)
    setDir(-1); setIndex((i) => Math.max(0, i - 1))
  }, [phase, endEarlyOpen, q])
  const resumeAfterBreak = () => {
    setBreakDone(true)
    setPhase("questions")
    setDir(1)
    setIndex(BREAK_AFTER)
    enteredAt.current = Date.now()
  }

  const currentAnswered = q
    ? scaleOptions
      ? scaleOptions.includes(answers[q.number] ?? "")
      : q.options?.length ? !!answers[q.number] : input.trim().length > 0 || !!answers[q.number]
    : false

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (loading || err || submitting || endEarlyOpen || !q || phase !== "questions") return
      const target = e.target as HTMLElement
      if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const choices = scaleOptions ?? (q.options || [])
      if (choices.length) {
        const n = Number.parseInt(e.key, 10)
        if (!Number.isNaN(n) && n >= 1 && n <= choices.length) { advance(choices[n - 1]); return }
        if (!scaleOptions) {
          const letter = e.key.toUpperCase().charCodeAt(0) - 65
          if (e.key.length === 1 && letter >= 0 && letter < choices.length) { advance(choices[letter]); return }
        }
      }
      if ((e.key === "Enter" || e.key === "ArrowRight") && currentAnswered) goNext()
      if (e.key === "ArrowLeft") goBack()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [loading, err, submitting, endEarlyOpen, q, phase, currentAnswered, goNext, goBack, scaleOptions, advance])

  const words = (q?.question || "").split(" ")

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-24 size-[34rem] opacity-60 md:-right-24 md:size-[44rem]">
        <MorphBlob seed={131 + index} breathe={false} className="size-full" />
      </div>
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 pt-5">
        <Link href="/assessments" className="flex items-center gap-2 rounded-full bg-card/80 py-2 pl-2 pr-4 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
          <span className="flex size-7 items-center justify-center rounded-full bg-background"><X className="size-4" aria-hidden="true" /></span>
          Save & exit
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden sm:inline text-muted-foreground">{name}</span>
          <span className="rounded-full bg-card border border-border px-3 py-1.5 text-xs font-semibold">{code}</span>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-5 w-full max-w-4xl px-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2"><span>{answeredCount} / {total} answered</span><span>{total} questions</span></div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: total ? `${((index + (submitting ? 1 : 0)) / total) * 100}%` : "0%" }} />
        </div>
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-4 text-muted-foreground">
              <MorphBlob seed={1} className="size-14" /><p>Loading questions...</p>
            </motion.div>
          ) : err ? (
            <motion.div key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-border bg-card p-6">
              <p className="text-sm text-red-600">{err}</p>
            </motion.div>
          ) : q ? (
            <motion.section key={q.number} custom={dir}
              variants={{ enter: (d: number) => ({ opacity: 0, x: d * 60, filter: "blur(8px)" }), center: { opacity: 1, x: 0, filter: "blur(0px)" }, exit: (d: number) => ({ opacity: 0, x: d * -60, filter: "blur(8px)" }) }}
              initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 220, damping: 28 }}
              className="flex flex-col gap-8 md:gap-10">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold tabular-nums">{String(index + 1).padStart(2, "0")}<span className="text-muted-foreground"> / {String(total).padStart(2, "0")}</span></span>
                <span className="h-px w-8 bg-border" aria-hidden="true" />
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground capitalize">{(q.domain || "general").replaceAll("_", " ")}</span>
              </div>

              <h1 id="question-heading" className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-4xl">
                {words.map((w, i) => (
                  <motion.span key={`${q.number}-${i}`} className="inline-block" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.02 * Math.min(i, 20), duration: 0.28 }}>
                    {w}{i < words.length - 1 ? "\u00A0" : ""}
                  </motion.span>
                ))}
              </h1>

              {scaleOptions ? (
                <LikertScale
                  value={scaleValue}
                  onChange={(v) => advance(scaleOptions[v - 1])}
                  labelledBy="question-heading"
                  labels={scaleOptions}
                  showAllLabels
                />
              ) : q.options && q.options.length > 0 ? (
                <div role="radiogroup" aria-label={q.question} className="grid w-full gap-3 sm:grid-cols-2">
                  {q.options.map((opt, i) => {
                    const selected = answers[q.number] === opt
                    return (
                      <motion.button key={`${q.number}-${i}`} type="button" role="radio" aria-checked={selected} onClick={() => advance(opt)}
                        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.04, type: "spring", stiffness: 260, damping: 24 }}
                        whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                        className={cn("group relative flex min-h-16 items-center gap-4 overflow-hidden rounded-2xl border bg-card p-4 text-left transition-colors", selected ? "border-foreground" : "border-border hover:border-foreground/30")}>
                        {selected && <motion.span layoutId={`opt-bg-${code}-${q.number}`} className="absolute inset-0 bg-foreground" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                        <span className={cn("relative flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors", selected ? "bg-accent text-accent-foreground" : "bg-background text-muted-foreground group-hover:bg-muted")} aria-hidden="true">
                          {selected ? <Check className="size-4" /> : LETTERS[i]}
                        </span>
                        <span className={cn("relative text-pretty text-base leading-snug transition-colors", selected ? "text-background" : "text-foreground")}>{opt}</span>
                      </motion.button>
                    )
                  })}
                </div>
              ) : (
                <div className="relative w-full overflow-hidden rounded-3xl border border-border bg-card focus-within:border-foreground/40">
                  <label className="block px-5 pt-4 text-xs font-medium text-muted-foreground">Type your answer</label>
                  <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && input.trim() && !endEarlyOpen) goNext() }} autoFocus placeholder="Your answer"
                    className="block w-full bg-transparent px-5 pb-5 pt-3 text-xl md:text-2xl font-medium tracking-wide outline-none placeholder:text-muted-foreground/50" />
                </div>
              )}
              {notice && <p className="text-sm text-amber-700">{notice}</p>}
              {submitErr && <p className="text-sm text-red-600">{submitErr}</p>}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 pb-6">
        <button type="button" onClick={goBack} disabled={index === 0 || loading || !!err || submitting} className="flex items-center gap-2 rounded-full px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:pointer-events-none disabled:opacity-30">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </button>
        <p className="hidden text-xs text-muted-foreground md:block">
          {submitting
            ? "Saving your responses..."
            : scaleOptions
              ? "Press 1\u20135 to answer \u00B7 advances automatically"
              : q?.options?.length
                ? "Press 1\u20139 or A\u2013F to answer \u00B7 advances automatically"
                : "Type your answer \u00B7 Enter to continue"}
        </p>
        {!loading && !err && (
          <div className="flex items-center gap-2">
            {!(scaleOptions || q?.options?.length) && (
              <motion.button type="button" onClick={goNext} disabled={!currentAnswered || submitting || endEarlyOpen} whileTap={{ scale: 0.96 }}
                className={cn("flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all disabled:opacity-30", index + 1 === total && currentAnswered ? "bg-primary text-primary-foreground" : "bg-foreground text-background")}>
                {submitting ? "Preparing report..." : index + 1 === total ? "Finish" : "Next"} {index + 1 === total ? <Check className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
              </motion.button>
            )}
            <button type="button" onClick={openEndEarly} disabled={submitting || phase !== "questions"}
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

      {phase === "break" && <AssessmentBreak moduleName={name} onContinue={resumeAfterBreak} />}

      <AnimatePresence>{submitting && <ReportComposer code={code} />}</AnimatePresence>
    </div>
  )
}

function ReportComposer({ code }: { code: string }) {
  const steps = [
    "Scoring your answers",
    "Analysing response pacing",
    "Writing your interpretation",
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
            {steps[step]}…
          </motion.p>
        </AnimatePresence>
        <p className="text-sm leading-relaxed text-background/60">
          Your personalised {code} report is being generated with TraitenceAI. This can take a minute. You can leave this page anytime - we&apos;ll email your report when it&apos;s ready.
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
