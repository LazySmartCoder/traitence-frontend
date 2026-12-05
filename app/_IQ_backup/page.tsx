"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { cn } from "@/lib/utils"
import { MorphBlob } from "@/components/morph-blob"
import { clearProgress, loadProgress, saveProgress } from "@/lib/store"

type IQQuestion = {
  number: number
  question: string
  type: string
  options: string[]
  domain: string
  difficulty: string
  memorize_before?: { text: string; display_seconds: number }
}
type IQResponse = { module: string; title: string; duration_minutes: number | null; total_questions: number; questions: IQQuestion[] }

const SLUG = "logical-reasoning"
const STORAGE_KEY = "traitence:iq-bank:logical-reasoning"
const LETTERS = ["A", "B", "C", "D", "E", "F"]

export default function IQPage() {
  const [data, setData] = useState<IQResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [input, setInput] = useState("")
  const [showStim, setShowStim] = useState(false)
  const [stimLeft, setStimLeft] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [done, setDone] = useState(false)
  const [dir, setDir] = useState(1)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const base = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000").replace(/\/$/, "")
        const res = await fetch(`${base}/api/IQ`, { cache: "no-store" })
        const json = await res.json()
        if (!res.ok) throw new Error(json?.detail || `Failed to load (${res.status})`)
        if (!mounted) return
        setData(json)
        const savedRaw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null
        const saved = savedRaw ? JSON.parse(savedRaw) : null
        const storeP = loadProgress(SLUG)
        const source = saved || (storeP ? { answers: storeP.answers, index: storeP.index, elapsed: 0 } : null)
        if (source) {
          setAnswers((source.answers || {}) as Record<number, string>)
          setIndex(Math.min(source.index || 0, (json.questions?.length || 1) - 1))
          setElapsed(typeof (source as any).elapsed === "number" ? (source as any).elapsed : 0)
        }
      } catch (e: any) {
        if (mounted) setErr(e.message || "Failed to load questions")
      } finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [])

  const q = data?.questions[index]
  const total = data?.questions.length ?? 0

  useEffect(() => {
    if (!data || done) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, index, elapsed }))
    saveProgress(SLUG, { answers: answers as any, index, updatedAt: Date.now() })
  }, [answers, index, elapsed, data, done])


  useEffect(() => {
    if (!q?.memorize_before) { setShowStim(false); setStimLeft(null); return }
    setShowStim(true)
    setStimLeft(q.memorize_before.display_seconds)
  }, [q?.number])

  useEffect(() => {
    if (!showStim || stimLeft === null) return
    if (stimLeft <= 0) { setShowStim(false); return }
    const t = setInterval(() => setStimLeft((s) => (s === null ? s : s <= 1 ? 0 : s - 1)), 1000)
    return () => clearInterval(t)
  }, [showStim, stimLeft])

  useEffect(() => { setInput(answers[q?.number ?? -1] ?? "") }, [q?.number, answers])

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers])

  const commit = (val: string) => { if (q) setAnswers((a) => ({ ...a, [q.number]: val })) }

  const goNext = () => {
    if (!q) return
    const val = q.options?.length ? (answers[q.number] ?? "") : input.trim()
    if (val) commit(val)
    if (index + 1 >= total) { setDone(true); window.localStorage.removeItem(STORAGE_KEY); clearProgress(SLUG) }
    else { setDir(1); setIndex((i) => i + 1) }
  }
  const goBack = () => { setDir(-1); setIndex((i) => Math.max(0, i - 1)) }

  const currentAnswered = q ? (q.options?.length ? !!answers[q.number] : input.trim().length > 0 || !!answers[q.number]) : false

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (loading || err || done || !q) return
      const target = e.target as HTMLElement
      if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return
      if (q.options?.length) {
        const n = Number.parseInt(e.key, 10)
        if (!Number.isNaN(n) && n >= 1 && n <= q.options.length) commit(q.options[n - 1])
        const letter = e.key.toUpperCase().charCodeAt(0) - 65
        if (e.key.length === 1 && letter >= 0 && letter < q.options.length) commit(q.options[letter])
      }
      if (e.key === "Enter" || e.key === "ArrowRight") { if (currentAnswered) goNext() }
      if (e.key === "ArrowLeft") goBack()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const words = (q?.question || "").split(" ")

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-24 size-[34rem] opacity-60 md:-right-24 md:size-[44rem]">
        <MorphBlob seed={131 + index} breathe={false} className="size-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-40 size-[28rem] opacity-70">
        <MorphBlob seed={17 + index * 3} breathe={false} fill="none" stroke="var(--primary)" className="size-full" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 pt-5">
        <Link href="/assessments/logical-reasoning" className="flex items-center gap-2 rounded-full bg-card/80 py-2 pl-2 pr-4 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
          <span className="flex size-7 items-center justify-center rounded-full bg-background"><X className="size-4" aria-hidden="true" /></span>
          Save & exit
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden sm:inline text-muted-foreground">{data?.title || "Intelligence & Cognitive Ability"}</span>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-5 w-full max-w-4xl px-5">
        <div className="flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answeredCount} aria-label={`${answeredCount} of ${total} answered`}>
          {Array.from({ length: total }).map((_, i) => {
            const qn = data?.questions[i]?.number
            const isAnswered = qn ? answers[qn] !== undefined && answers[qn] !== "" : false
            return (
              <button key={i} type="button" onClick={() => { setDir(i > index ? 1 : -1); setIndex(i) }} aria-label={`Go to question ${i + 1}`} className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <motion.span className={cn("absolute inset-y-0 left-0 rounded-full", i === index ? "bg-foreground" : "bg-primary")} initial={false} animate={{ width: isAnswered || i === index ? "100%" : "0%" }} transition={{ type: "spring", stiffness: 160, damping: 24 }} />
              </button>
            )
          })}
        </div>
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-4 text-muted-foreground">
              <MorphBlob seed={1} className="size-14" />
              <p>Loading questions…</p>
            </motion.div>
          ) : err ? (
            <motion.div key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-border bg-card p-6">
              <p className="text-sm text-red-600">{err}</p>
              <p className="mt-2 text-xs text-muted-foreground">Make sure the backend is running and NEXT_PUBLIC_API_BASE points to it.</p>
            </motion.div>
          ) : done ? (
            <motion.section key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
              <span className="w-fit rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">Completed</span>
              <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">Responses recorded.</h1>
              <p className="text-muted-foreground">You answered {answeredCount} of {total} questions.</p>
              <div className="flex gap-3">
                <Link href="/assessments/logical-reasoning" className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background">Back to assessment <ArrowRight className="size-4" /></Link>
                <button onClick={() => { setDone(false); setIndex(0); setAnswers({}); window.localStorage.removeItem(STORAGE_KEY); clearProgress(SLUG); setElapsed(0) }} className="rounded-full border border-border px-6 py-3 text-sm font-medium">Restart</button>
              </div>
            </motion.section>
          ) : q ? (
            <motion.section key={q.number} custom={dir}
              variants={{ enter: (d: number) => ({ opacity: 0, x: d * 60, filter: "blur(8px)" }), center: { opacity: 1, x: 0, filter: "blur(0px)" }, exit: (d: number) => ({ opacity: 0, x: d * -60, filter: "blur(8px)" }) }}
              initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 220, damping: 28 }}
              className="flex flex-col gap-8 md:gap-10">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold tabular-nums">{String(index + 1).padStart(2, "0")}<span className="text-muted-foreground"> / {String(total).padStart(2, "0")}</span></span>
                <span className="h-px w-8 bg-border" aria-hidden="true" />
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground capitalize">{q.domain.replaceAll("_", " ")}</span>
              </div>

              {q.memorize_before && showStim && (
                <div className="rounded-3xl border border-border bg-card p-8 text-center">
                  <p className="text-xs font-medium text-muted-foreground mb-4">Memorize this ({stimLeft ?? q.memorize_before.display_seconds}s)</p>
                  <p className="text-4xl md:text-6xl font-semibold tracking-[0.18em]">{q.memorize_before.text}</p>
                  <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((stimLeft ?? 0) / Math.max(1, q.memorize_before.display_seconds)) * 100}%` }} />
                  </div>
                </div>
              )}

              <h1 className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-4xl">
                {words.map((w, i) => (
                  <motion.span key={`${q.number}-${i}`} className="inline-block" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i, duration: 0.28 }}>
                    {w}{i < words.length - 1 ? "\u00A0" : ""}
                  </motion.span>
                ))}
              </h1>

              {q.options && q.options.length > 0 ? (
                <div role="radiogroup" aria-label={q.question} className="grid w-full gap-3 sm:grid-cols-2">
                  {q.options.map((opt, i) => {
                    const selected = answers[q.number] === opt
                    return (
                      <motion.button key={`${q.number}-${i}`} type="button" role="radio" aria-checked={selected}
                        onClick={() => commit(opt)}
                        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 260, damping: 24 }}
                        whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                        className={cn("group relative flex min-h-16 items-center gap-4 overflow-hidden rounded-2xl border bg-card p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2", selected ? "border-foreground" : "border-border hover:border-foreground/30")}>
                        {selected && <motion.span layoutId={`opt-bg-${q.number}`} className="absolute inset-0 bg-foreground" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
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
                  <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && input.trim()) goNext() }} autoFocus placeholder="Your answer"
                    className="block w-full bg-transparent px-5 pb-5 pt-3 text-xl md:text-2xl font-medium tracking-wide outline-none placeholder:text-muted-foreground/50" />
                  <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
                    <span>Press Enter to continue</span>
                    <span className="tabular-nums">{input.length}</span>
                  </div>
                </div>
              )}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 pb-6">
        <button type="button" onClick={goBack} disabled={index === 0 || loading || !!err || done} className="flex items-center gap-2 rounded-full px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:pointer-events-none disabled:opacity-30">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </button>
        <p className="hidden text-xs text-muted-foreground md:block">
          {q?.options?.length ? "Press A–D to answer · Enter to continue" : "Press Enter to continue"}
        </p>
        {!done && !loading && !err && (
          <motion.button type="button" onClick={goNext} disabled={!currentAnswered} whileTap={{ scale: 0.96 }}
            className={cn("flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all disabled:opacity-30", index + 1 === total && currentAnswered ? "bg-primary text-primary-foreground" : "bg-foreground text-background")}>
            {index + 1 === total ? "Finish" : "Next"} {index + 1 === total ? <Check className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
          </motion.button>
        )}
      </footer>
    </div>
  )
}
