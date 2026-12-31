"use client"

import { ArrowRight, Check, Lightbulb, Lock } from "lucide-react"

type Insight = {
  number?: number | string
  question?: string
  answer?: string
  options?: string[]
  domain?: string
  insight?: string
}

function QuestionCard({ row }: { row: Insight }) {
  return (
    <article className="rounded-3xl border border-border bg-card p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums">{row.number}</span>
          {row.domain ? <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground capitalize">{String(row.domain).replaceAll("_", " ")}</span> : null}
        </div>
        <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground">Preference</span>
      </div>
      <h4 className="mt-4 text-base font-semibold leading-relaxed md:text-lg">{row.question}</h4>
      <div className="mt-3 rounded-2xl bg-background px-4 py-3 text-sm">
        <span className="font-medium text-foreground">Your answer: </span>
        <span className="text-muted-foreground">{String(row.answer ?? "")}</span>
      </div>
      <div className="mt-4 rounded-2xl bg-muted/50 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"><Lightbulb className="size-3.5" /> What this tells us</div>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">{row.insight || "A written interpretation was not generated for this attempt."}</p>
      </div>
    </article>
  )
}

export function PreferenceQuestionReview({
  insights,
  questions = [],
  answers = {},
  previewCount,
  isIQ = false,
}: {
  insights?: Insight[]
  questions?: any[]
  answers?: Record<string, any>
  previewCount?: number
  isIQ?: boolean
}) {
  const rows: Insight[] = Array.isArray(insights) && insights.length
    ? insights
    : questions.map((q) => ({
        number: q.number,
        question: q.question,
        answer: answers[String(q.number)] ?? answers[q.number],
        options: q.options,
        domain: q.domain,
        insight: "",
      })).filter((row) => row.answer !== undefined && row.answer !== null && String(row.answer).trim() !== "")

  if (!rows.length) return null

  const limit = typeof previewCount === "number" && previewCount >= 0 && previewCount < rows.length ? previewCount : rows.length
  const visibleRows = rows.slice(0, limit)
  const lockedRows = rows.slice(limit)
  const sharedBenefits = [
    { title: "Certificate of completion", desc: "Download a shareable Traitence certificate recording your completion and score for this attempt.", wide: false },
    { title: "Share your reflection", desc: "Export a polished PDF and certificate to keep or share — a record of this attempt, not a professional qualification.", wide: true },
  ]
  const benefits = [
    ...(isIQ
      ? [
          { title: `All ${rows.length} question explanations`, desc: `Full interpretation for the remaining ${lockedRows.length} questions and every answer you gave.`, wide: false },
          { title: "Skill-by-skill interpretation", desc: "Strengths, areas to grow and personalised recommendations for each thinking skill.", wide: false },
          { title: "Domain & difficulty breakdown", desc: "Accuracy by difficulty level, reasoning profile and problem-solving consistency.", wide: false },
          { title: "Memory performance", desc: "A closer look at how you handled recall and memory tasks.", wide: false },
          { title: "Closer look at each question", desc: "Detailed question-level review and progress tracking across attempts.", wide: false },
        ]
      : [
          { title: `All ${rows.length} question insights`, desc: `Full interpretation for the remaining ${lockedRows.length} questions — what each choice may say about you.`, wide: false },
          { title: "Every dimension, explained", desc: "What your score means, behavioural tendencies, possible blind spots and work/personal impact.", wide: false },
          { title: "Practical next steps", desc: "Tailored development exercises or management practices for each dimension.", wide: false },
          { title: "Key patterns & interactions", desc: "How your dimensions combine in everyday life, plus specific “Try next” actions.", wide: false },
          { title: "Deeper dive & full charts", desc: "Hidden behavioural insights, a 7-day action plan, real-life examples, blind spots, your next milestone and expanded visualisations.", wide: false },
        ]),
    ...sharedBenefits,
  ]

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">Question-by-question review</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          For each question, this explains what your selected option may say about the way you approach that situation. There are no right or wrong choices here; read each note with your other answers rather than as a fixed label.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {visibleRows.map((row, i) => (
          <QuestionCard key={`${row.number ?? i}`} row={row} />
        ))}

        {lockedRows.length ? (
          <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/40 p-4 sm:p-6 md:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden opacity-30 blur-md">
              <div className="flex flex-col gap-4 p-4">
                {lockedRows.slice(0, 2).map((row, i) => (
                  <QuestionCard key={`bg-${row.number ?? i}`} row={row} />
                ))}
              </div>
            </div>
            <div className="relative mx-auto flex max-w-2xl flex-col gap-5 rounded-3xl bg-card/95 p-6 shadow-lg ring-1 ring-border/70 backdrop-blur-md md:p-8">
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Lock className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xl font-semibold tracking-tight md:text-2xl">Unlock your full report — everything included</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                    Get the interpretation for the remaining {lockedRows.length} questions, plus every insight and tool in your complete report.
                  </p>
                </div>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {benefits.map((item) => (
                  <li key={item.title} className={item.wide ? "flex items-start gap-2.5 rounded-2xl bg-background/80 p-3.5 sm:col-span-2" : "flex items-start gap-2.5 rounded-2xl bg-background/80 p-3.5"}>
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">{item.title}</span>
                      <span className="text-xs leading-relaxed text-muted-foreground">{item.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col items-center gap-3 pt-1 text-center">
                <p className="text-xs text-muted-foreground">Understand your blind spots · Grow with practical steps · Share verified proof</p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="#unlock-report"
                    className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
                  >
                    ₹29 Unlock full report
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#unlock-report"
                    className="inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-background px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-foreground/50"
                  >
                    Unlock for free
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
