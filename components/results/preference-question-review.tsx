"use client"

import { ArrowRight, Lightbulb, Lock } from "lucide-react"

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
}: {
  insights?: Insight[]
  questions?: any[]
  answers?: Record<string, any>
  previewCount?: number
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
          <div className="relative max-h-64 overflow-hidden rounded-3xl">
            <div aria-hidden="true" className="pointer-events-none select-none opacity-55 blur-[0.5px]">
              <QuestionCard row={lockedRows[0]} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-card/20 via-card/75 to-card px-4 py-6">
              <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl bg-card/90 p-5 text-center shadow-lg ring-1 ring-border/70 backdrop-blur-sm">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Lock className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-semibold">Unlock the remaining {lockedRows.length} questions</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    See the full interpretation and guidance for every answer in this report.
                  </p>
                </div>
                <a href="#unlock-report" className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background">
                  ₹29 Unlock
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
