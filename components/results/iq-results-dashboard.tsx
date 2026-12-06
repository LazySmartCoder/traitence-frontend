"use client"

import { motion } from "motion/react"
import { Brain, CheckCircle2, Clock, Gauge, Target, TrendingUp, XCircle, MinusCircle, Zap } from "lucide-react"
import type { Assessment } from "@/lib/assessments"
import { cn } from "@/lib/utils"

type Any = any

function Stat({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl bg-card p-5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="size-4 text-primary" />{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  )
}

function Bar({ label, value, tone = "bg-primary" }: { label: string; value: number; tone?: string }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">{v.toFixed(0)} / 100</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <motion.div className={cn("h-full rounded-full", tone)} initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 70, damping: 16 }} />
      </div>
    </div>
  )
}

function Radar({ items }: { items: { label: string; score: number }[] }) {
  const size = 280
  const cx = size / 2
  const cy = size / 2
  const r = 96
  const n = items.length || 1
  const pt = (i: number, val: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const rr = r * (Math.max(0, Math.min(100, val)) / 100)
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]
  }
  const poly = items.map((it, i) => pt(i, it.score).join(",")).join(" ")
  const rings = [25, 50, 75, 100]
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[320px]">
      {rings.map((rv) => (
        <polygon key={rv} points={items.map((_, i) => pt(i, rv).join(",")).join(" ")} fill="none" stroke="currentColor" className="text-border" strokeWidth="1" />
      ))}
      {items.map((_, i) => {
        const [x, y] = pt(i, 100)
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" className="text-border" strokeWidth="1" />
      })}
      <polygon points={poly} fill="color-mix(in oklab, var(--primary) 22%, transparent)" stroke="var(--primary)" strokeWidth="2" />
      {items.map((it, i) => {
        const [x, y] = pt(i, 100)
        const [dx, dy] = pt(i, 115)
        return (
          <g key={it.label}>
            <circle cx={x} cy={y} r="2" fill="var(--primary)" />
            <text x={dx} y={dy} textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground text-[9px]">{it.label.replace(" reasoning", "")}</text>
          </g>
        )
      })}
    </svg>
  )
}

function statusOf(q: Any) {
  if (q.correct) return "correct"
  if (q.user_answer === null || q.user_answer === undefined || q.user_answer === "") return "unanswered"
  return "wrong"
}

function QuestionReview({ q }: { q: Any }) {
  const st = statusOf(q)
  const isMemory = q.domain === "memory_recall"
  return (
    <article className="rounded-3xl border border-border bg-card p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums">{q.number}</span>
          <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground capitalize">{String(q.domain || "").replaceAll("_", " ")}</span>
          <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground capitalize">{q.difficulty}</span>
        </div>
        <div className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
          st === "correct" && "bg-emerald-500/10 text-emerald-700",
          st === "wrong" && "bg-red-500/10 text-red-700",
          st === "unanswered" && "bg-amber-500/10 text-amber-700")}>
          {st === "correct" ? <CheckCircle2 className="size-3.5" /> : st === "wrong" ? <XCircle className="size-3.5" /> : <MinusCircle className="size-3.5" />}
          {st === "correct" ? "Correct" : st === "wrong" ? "Wrong" : "Not answered"}
        </div>
      </div>

      <h4 className="mt-4 text-base font-semibold leading-relaxed md:text-lg">{q.question}</h4>

      {!isMemory && Array.isArray(q.options) && q.options.length > 0 && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {q.options.map((opt: string, i: number) => {
            const isCorrect = String(opt) === String(q.correct_answer)
            const isUser = String(opt) === String(q.user_answer)
            return (
              <div key={i} className={cn("flex items-start gap-3 rounded-2xl border px-3 py-3 text-sm",
                isCorrect && "border-emerald-500/40 bg-emerald-500/5",
                isUser && !isCorrect && "border-red-500/40 bg-red-500/5",
                !isCorrect && !(isUser && !isCorrect) && "border-border bg-background")}>
                <span className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                  isCorrect ? "bg-emerald-500 text-white" : isUser ? "bg-red-500 text-white" : "bg-muted text-muted-foreground")}>
                  {String.fromCharCode(65 + i)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="leading-relaxed">{opt}</div>
                  <div className="mt-1 flex gap-2 text-[11px]">
                    {isCorrect && <span className="font-medium text-emerald-700">Correct answer</span>}
                    {isUser && !isCorrect && <span className="font-medium text-red-700">Your answer</span>}
                    {isUser && isCorrect && <span className="font-medium text-emerald-700">Your answer</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {isMemory && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/5 px-4 py-3 text-sm"><div className="text-[11px] font-medium text-emerald-700">Correct sequence</div><div className="mt-1 font-semibold tracking-wider">{String(q.correct_answer ?? "")}</div></div>
          <div className={cn("rounded-2xl border px-4 py-3 text-sm", st === "correct" ? "border-emerald-500/40 bg-emerald-500/5" : "border-red-500/40 bg-red-500/5")}><div className={cn("text-[11px] font-medium", st === "correct" ? "text-emerald-700" : "text-red-700")}>Your answer</div><div className="mt-1 font-semibold tracking-wider">{q.user_answer ? String(q.user_answer) : "Not answered"}</div></div>
        </div>
      )}

      {!isMemory && st !== "correct" && (
        <div className="mt-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Your answer: </span>
          {q.user_answer ? String(q.user_answer) : <span className="italic">Not answered</span>}
        </div>
      )}

      <div className="mt-4 rounded-2xl bg-muted/50 p-4">
        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Solution</div>
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">{q.explanation || "Explanation unavailable."}</p>
      </div>
    </article>
  )
}

export function IQResultsDashboard({ assessment, iq }: { assessment: Assessment; iq: Any }) {
  const overall = iq?.overall || {}
  const domains = iq?.domains || {}
  const memory = iq?.memory || {}
  const accuracy = iq?.accuracy || {}
  const timing = iq?.timing || {}
  const eff = iq?.cognitive_efficiency || {}
  const ps = iq?.problem_solving || {}
  const cons = iq?.consistency || {}
  const strengths = iq?.strengths || []
  const improvements = iq?.areas_for_improvement || []
  const perQuestion = (iq?.per_question || []) as Any[]

  const domainItems = [
    { key: "numerical_reasoning", label: "Numerical", score: domains?.numerical_reasoning?.score ?? 0 },
    { key: "logical_reasoning", label: "Logical", score: domains?.logical_reasoning?.score ?? 0 },
    { key: "verbal_reasoning", label: "Verbal", score: domains?.verbal_reasoning?.score ?? 0 },
    { key: "abstract_reasoning", label: "Abstract", score: domains?.abstract_reasoning?.score ?? 0 },
  ]
  const diff = accuracy?.difficulty_wise_accuracy || {}

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Brain} label="Overall cognitive score" value={`${Number(overall.weighted_cognitive_score ?? 0).toFixed(1)} / 100`} sub="Weighted by item difficulty (descriptive)" />
        <Stat icon={Target} label="Response accuracy" value={`${Number(accuracy.cognitive_accuracy_percent ?? 0).toFixed(1)}%`} sub={`${overall.cognitive_correct ?? 0} of ${overall.cognitive_questions ?? 0} cognitive correct`} />
        <Stat icon={Clock} label="Avg. response time" value={timing.average_response_time_seconds != null ? `${Number(timing.average_response_time_seconds).toFixed(1)}s` : "N/A"} sub={timing.average_correct_response_time_seconds != null ? `${Number(timing.average_correct_response_time_seconds).toFixed(1)}s on correct answers` : "Timing not captured"} />
        <Stat icon={Gauge} label="Cognitive efficiency" value={eff.efficiency_index != null ? `${Number(eff.efficiency_index).toFixed(1)} / 100` : "N/A"} sub={eff.correct_per_minute != null ? `${Number(eff.correct_per_minute).toFixed(2)} correct per min` : "Descriptive indicator"} />
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-3xl bg-card p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold tracking-tight">Reasoning profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">Normalized domain scores (0-100).</p>
          <div className="mt-4"><Radar items={domainItems} /></div>
        </div>
        <div className="rounded-3xl bg-card p-6 lg:col-span-3">
          <h2 className="text-xl font-semibold tracking-tight">Domain breakdown</h2>
          <div className="mt-5 flex flex-col gap-5">
            {domainItems.map((d) => <Bar key={d.key} label={domains?.[d.key]?.label || d.label} value={d.score} />)}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-card p-6">
          <h3 className="text-lg font-semibold tracking-tight">Problem-solving & consistency</h3>
          <div className="mt-5 flex flex-col gap-5">
            <Bar label="Problem-solving performance" value={Number(ps.score ?? 0)} tone="bg-foreground/80" />
            <Bar label="Cognitive consistency" value={Number(cons.score ?? 0)} tone="bg-primary/80" />
            <p className="text-xs leading-relaxed text-muted-foreground">{cons.label || "Consistency is calculated from cross-domain accuracy spread."} Problem-solving is based on moderate/hard cognitive items.</p>
          </div>
        </div>
        <div className="rounded-3xl bg-card p-6">
          <h3 className="text-lg font-semibold tracking-tight">Difficulty-wise accuracy</h3>
          <div className="mt-5 flex flex-col gap-5">
            {(["easy","moderate","hard"] as const).map((lvl) => (
              <Bar key={lvl} label={`${lvl[0].toUpperCase()+lvl.slice(1)} (${diff?.[lvl]?.correct ?? 0}/${diff?.[lvl]?.total ?? 0})`} value={Number(diff?.[lvl]?.accuracy_percent ?? 0)} />
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Unanswered questions are counted as not correct in accuracy/score calculations.</p>
        </div>
        <div className="rounded-3xl bg-card p-6">
          <h3 className="text-lg font-semibold tracking-tight">Memory performance</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-background p-4"><div className="text-xs text-muted-foreground">Memory retention</div><div className="mt-1 text-xl font-semibold">{memory.memory_retention_percent != null ? `${memory.memory_retention_percent}%` : "N/A"}</div></div>
            <div className="rounded-2xl bg-background p-4"><div className="text-xs text-muted-foreground">Sequential memory</div><div className="mt-1 text-xl font-semibold">{memory.sequential_memory_score != null ? `${memory.sequential_memory_score}` : "N/A"}</div></div>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            {(memory.exercises || []).map((ex: any, i: number) => (
              <div key={i} className="rounded-2xl border border-border p-3 text-sm">
                <div className="flex items-center justify-between"><span className="font-medium">Memory exercise {i + 1}</span><span className={cn("text-xs", ex.exact_match ? "text-primary" : "text-muted-foreground")}>{ex.exact_match ? "Exact match" : "Partial / missed"}</span></div>
                <div className="mt-2 flex gap-4 text-xs text-muted-foreground"><span>Character retention: <span className="font-medium text-foreground">{ex.character_retention_percent}%</span></span><span>Positional accuracy: <span className="font-medium text-foreground">{ex.positional_accuracy_percent}%</span></span></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{memory.note}</p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-card p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-primary"><TrendingUp className="size-4" /> Strongest cognitive dimensions</div>
          <ul className="mt-4 flex flex-col gap-3">
            {strengths.map((s: any) => (
              <li key={s.domain} className="flex items-center justify-between rounded-2xl bg-background px-4 py-3"><span className="font-medium">{s.label}</span><span className="tabular-nums text-muted-foreground">{Number(s.score).toFixed(1)} / 100</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-card p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground"><Zap className="size-4 text-primary" /> Areas for improvement</div>
          <ul className="mt-4 flex flex-col gap-3">
            {improvements.map((s: any) => (
              <li key={s.domain} className="flex items-center justify-between rounded-2xl bg-background px-4 py-3"><span className="font-medium">{s.label}</span><span className="tabular-nums text-muted-foreground">{Number(s.score).toFixed(1)} / 100</span></li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">These are descriptive performance areas from this item set, not diagnoses or fixed ability labels.</p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">Question-by-question review</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">Every question with the correct answer, your answer, and a solution explanation.</p>
        </div>
        <div className="flex flex-col gap-4">
          {perQuestion.map((q: any) => <QuestionReview key={q.number} q={q} />)}
        </div>
      </section>

      <p className="text-xs leading-relaxed text-muted-foreground">{iq?.disclaimer} Timing/efficiency/consistency are descriptive indicators, not clinically validated measures. No standardized IQ value or population percentile is calculated.</p>
    </div>
  )
}
