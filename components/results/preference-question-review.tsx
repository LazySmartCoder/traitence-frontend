"use client"

import { ArrowUpRight, Lightbulb, Lock } from "lucide-react"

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
  lockedCount,
  isIQ = false,
  onUnlock,
}: {
  insights?: Insight[]
  questions?: any[]
  answers?: Record<string, any>
  previewCount?: number
  lockedCount?: number
  isIQ?: boolean
  onUnlock?: () => void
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
  const hiddenCount = Math.max(lockedCount ?? 0, rows.length - limit)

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

        {hiddenCount > 0 ? (
          <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-6 text-background md:px-8 md:py-7">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-accent/25 blur-3xl" />
            <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-background/10 ring-1 ring-background/20">
                  <Lock className="size-5 text-accent" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1.5">
                  <p className="text-balance text-xl font-semibold tracking-tight md:text-2xl">
                    The remaining {hiddenCount} question interpretations are included in the full report.
                  </p>
                  <p className="text-sm text-background/70">
                    Meaning, what each choice may say about you and tailored next steps for every question.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onUnlock}
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-transform hover:scale-[1.02]"
              >
                Unlock for free <ArrowUpRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
