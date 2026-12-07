"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, ArrowRight, Check, CloudCheck, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import type { Assessment, Question } from "@/lib/assessments"
import { categoryLabel, sourceSlugFor } from "@/lib/assessments"
import { moduleCodeForSlug } from "@/lib/module-codes"
import type { Answer, Answers } from "@/lib/scoring"
import { scoreAssessment } from "@/lib/scoring"
import {
  clearPaymentReceipt,
  clearProgress,
  clearSubmissionReceipt,
  loadProgress,
  saveProgress,
  saveResult,
  saveSubmissionPayload,
  useHydrated,
} from "@/lib/store"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"
import { LikertScale } from "./likert-scale"
import { OpenInput } from "./open-input"
import { OptionList } from "./option-list"
import { IntelligenceCognitiveRunner } from "./intelligence-cognitive-runner"
import { ModuleRunner } from "./module-runner"

export function AssessmentRunner({ assessment }: { assessment: Assessment }) {
  const code = moduleCodeForSlug(assessment.slug)
  if (assessment.slug === "logical-reasoning" || assessment.slug === "intelligence-cognitive" || code === "IQ") {
    return <IntelligenceCognitiveRunner assessment={assessment} />
  }
  if (code) {
    return <ModuleRunner code={code} name={assessment.title} slug={assessment.slug} />
  }
  const hydrated = useHydrated()
  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-busy="true">
        <MorphBlob seed={assessment.seed} className="size-24" />
        <span className="sr-only">Loading assessment</span>
      </div>
    )
  }
  return <Runner assessment={assessment} />
}

const TYPE_LABEL: Record<Question["type"], string> = {
  likert: "Scale",
  mcq: "Puzzle",
  choice: "Scenario",
  open: "Reflection",
}

function Runner({ assessment }: { assessment: Assessment }) {
  const router = useRouter()
  const { questions, slug } = assessment
  const code = moduleCodeForSlug(slug) ?? slug
  const [state, setState] = useState(() => {
    const saved = loadProgress(slug)
    return {
      answers: saved?.answers ?? ({} as Answers),
      index: Math.min(saved?.index ?? 0, questions.length - 1),
      dir: 1,
    }
  })
  const [savedTick, setSavedTick] = useState(0)
  const [finishing, setFinishing] = useState(false)
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const { answers, index, dir } = state
  const question = questions[index]
  const isLast = index === questions.length - 1
  const answered = (q: Question) => answers[q.id] !== undefined && answers[q.id] !== ""
  const canAdvance = question.type === "open" || answered(question)
  const answeredCount = questions.filter(answered).length

  useEffect(() => {
    if (finishing) return
    saveProgress(slug, { answers, index, updatedAt: Date.now() })
    setSavedTick((t) => t + 1)
  }, [answers, index, slug, finishing])

  useEffect(() => () => clearTimeout(advanceTimer.current), [])

  const go = useCallback(
    (delta: number) => {
      clearTimeout(advanceTimer.current)
      setState((s) => {
        const next = Math.max(0, Math.min(questions.length - 1, s.index + delta))
        return next === s.index ? s : { ...s, index: next, dir: delta }
      })
    },
    [questions.length],
  )

  const finish = useCallback(() => {
    clearTimeout(advanceTimer.current)
    setFinishing(true)
    const result = scoreAssessment(assessment, answers)
    saveResult(slug, result)
    saveSubmissionPayload(slug, {
      moduleSlug: slug,
      sourceSlug: sourceSlugFor(slug),
      moduleTitle: assessment.title,
      answers,
      result,
      completedAt: result.completedAt,
    })
    clearSubmissionReceipt(slug)
    clearPaymentReceipt(slug)
    clearProgress(slug)
    setTimeout(() => router.replace(`/assessments/${code}/results`), 2200)
  }, [answers, assessment, router, slug])

  const next = useCallback(() => {
    if (!canAdvance) return
    if (isLast) finish()
    else go(1)
  }, [canAdvance, finish, go, isLast])

  const setAnswer = useCallback(
    (value: Answer, autoAdvance: boolean) => {
      setState((s) => ({ ...s, answers: { ...s.answers, [question.id]: value } }))
      clearTimeout(advanceTimer.current)
      if (autoAdvance && !isLast) advanceTimer.current = setTimeout(() => go(1), 420)
    },
    [go, isLast, question.id],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finishing) return
      const target = e.target as HTMLElement
      if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number.parseInt(e.key, 10)
      if (question.type === "likert" && n >= 1 && n <= 5) setAnswer(n, true)
      if ((question.type === "mcq" || question.type === "choice") && !Number.isNaN(n) && n >= 1 && n <= question.options.length)
        setAnswer(n - 1, true)
      if (question.type === "mcq" || question.type === "choice") {
        const letter = e.key.toUpperCase().charCodeAt(0) - 65
        if (e.key.length === 1 && letter >= 0 && letter < question.options.length) setAnswer(letter, true)
      }
      if (e.key === "Enter" || e.key === "ArrowRight") next()
      if (e.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [finishing, go, next, question, setAnswer])

  const headingId = `q-${question.id}`
  const words = question.text.split(" ")

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-24 size-[34rem] opacity-60 md:-right-24 md:size-[44rem]">
        <MorphBlob seed={assessment.seed * 31 + index} breathe={false} className="size-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-40 size-[28rem] opacity-70">
        <MorphBlob seed={assessment.seed * 17 + index * 3} breathe={false} fill="none" stroke="var(--primary)" className="size-full" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 pt-5">
        <Link
          href={`/assessments/${code}`}
          className="flex items-center gap-2 rounded-full bg-card/80 py-2 pl-2 pr-4 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-background">
            <X className="size-4" aria-hidden="true" />
          </span>
          Save & exit
        </Link>
        <div className="flex min-w-0 flex-col items-end text-right">
          <span className="truncate text-sm font-medium">{assessment.title}</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={savedTick}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1 text-xs text-muted-foreground"
              role="status"
            >
              <CloudCheck className="size-3.5 text-primary" aria-hidden="true" />
              Autosaved
            </motion.span>
          </AnimatePresence>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-5 w-full max-w-4xl px-5">
        <div
          className="flex gap-1"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={answeredCount}
          aria-label={`${answeredCount} of ${questions.length} answered`}
        >
          {questions.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setState((s) => (i <= s.index || answered(questions[i - 1] ?? q) ? { ...s, index: i, dir: i > s.index ? 1 : -1 } : s))}
              aria-label={`Go to question ${i + 1}`}
              className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
            >
              <motion.span
                className={cn("absolute inset-y-0 left-0 rounded-full", i === index ? "bg-foreground" : "bg-primary")}
                initial={false}
                animate={{ width: answered(q) || i === index ? "100%" : "0%" }}
                transition={{ type: "spring", stiffness: 160, damping: 24 }}
              />
            </button>
          ))}
        </div>
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section
            key={question.id}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 60, filter: "blur(8px)" }),
              center: { opacity: 1, x: 0, filter: "blur(0px)" },
              exit: (d: number) => ({ opacity: 0, x: d * -60, filter: "blur(8px)" }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            className="flex flex-col gap-8 md:gap-10"
            aria-labelledby={headingId}
          >
            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold tabular-nums">
                {String(index + 1).padStart(2, "0")}
                <span className="text-muted-foreground"> / {String(questions.length).padStart(2, "0")}</span>
              </span>
              <span className="h-px w-8 bg-border" aria-hidden="true" />
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                {TYPE_LABEL[question.type]}
              </span>
            </div>

            <h1 id={headingId} className="text-balance text-2xl font-semibold leading-tight tracking-tight md:text-4xl">
              {words.map((w, i) => (
                <motion.span
                  key={`${w}-${i}`}
                  className="inline-block"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.35 }}
                >
                  {w}
                  {i < words.length - 1 ? "\u00A0" : ""}
                </motion.span>
              ))}
            </h1>

            <div>
              {question.type === "likert" && (
                <LikertScale
                  value={answers[question.id] as number | undefined}
                  onChange={(v) => setAnswer(v, true)}
                  labelledBy={headingId}
                  labels={question.options}
                />
              )}
              {question.type === "mcq" && (
                <OptionList
                  groupId={question.id}
                  options={question.options}
                  value={answers[question.id] as number | undefined}
                  onChange={(v) => setAnswer(v, true)}
                  labelledBy={headingId}
                />
              )}
              {question.type === "choice" && (
                <OptionList
                  groupId={question.id}
                  options={question.options.map((o) => o.label)}
                  value={answers[question.id] as number | undefined}
                  onChange={(v) => setAnswer(v, true)}
                  labelledBy={headingId}
                />
              )}
              {question.type === "open" && (
                <OpenInput
                  value={(answers[question.id] as string | undefined) ?? ""}
                  onChange={(v) => setAnswer(v, false)}
                  onSubmit={next}
                  placeholder={question.placeholder}
                  labelledBy={headingId}
                />
              )}
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 pb-6">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="flex items-center gap-2 rounded-full px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </button>
        <p className="hidden text-xs text-muted-foreground md:block">
          {question.type === "likert" && "Press 1\u20135 to answer \u00B7 Enter to continue"}
          {(question.type === "mcq" || question.type === "choice") && "Press A\u2013D to answer \u00B7 Enter to continue"}
          {question.type === "open" && `${assessment.title} \u00B7 ${categoryLabel(assessment.category)}`}
        </p>
        <motion.button
          type="button"
          onClick={next}
          disabled={!canAdvance}
          whileTap={{ scale: 0.96 }}
          className={cn(
            "flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all disabled:opacity-30",
            isLast && canAdvance ? "bg-primary text-primary-foreground" : "bg-foreground text-background",
          )}
        >
          {isLast ? "See my report" : question.type === "open" && !answered(question) ? "Skip" : "Next"}
          {isLast ? <Check className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
        </motion.button>
      </footer>

      <AnimatePresence>{finishing && <Composing seed={assessment.seed} />}</AnimatePresence>
    </div>
  )
}

function Composing({ seed }: { seed: number }) {
  const steps = ["Scoring your answers", "Mapping your dimensions", "Writing your report"]
  const [step, setStep] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 700)
    return () => clearInterval(t)
  }, [steps.length])
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-foreground text-background"
      role="status"
      aria-live="polite"
    >
      <motion.div
        initial={{ scale: 0.4, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 12 }}
        className="relative size-48"
      >
        <MorphBlob seed={seed} duration={2.4} className="absolute inset-0 size-full" />
        <MorphBlob seed={seed + 7} duration={3} fill="none" stroke="var(--accent)" className="absolute -inset-6 size-[calc(100%+3rem)]" />
      </motion.div>
      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="text-lg font-medium"
        >
          {steps[step]}{"\u2026"}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  )
}
