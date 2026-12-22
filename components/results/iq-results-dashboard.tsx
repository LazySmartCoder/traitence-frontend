"use client"

import { motion } from "motion/react"
import { BookOpen, Brain, CheckCircle2, Clock, Gauge, Info, Lightbulb, Target, TrendingUp, XCircle, MinusCircle, Zap } from "lucide-react"

import type { Assessment } from "@/lib/assessments"
import { cn } from "@/lib/utils"

type Any = any

type InterpretationDomain = {
  interpretation?: string
  relative_position?: string
  observed_strengths?: string[]
  development_opportunities?: string[]
  limitations?: string[]
}

type IQInterpretation = {
  report_title?: string
  executive_summary?: string
  overall_interpretation?: string
  domain_analysis?: Record<string, InterpretationDomain>
  cognitive_strengths?: string[]
  development_areas?: string[]
  difficulty_analysis?: string
  memory_analysis?: string
  response_time_analysis?: string
  personalised_recommendations?: string[]
  interpretation_limitations?: string[]
  closing_note?: string
}

const INTERPRETATION_DOMAINS = [
  { key: "logical_reasoning", label: "Logical reasoning" },
  { key: "numerical_reasoning", label: "Numerical reasoning" },
  { key: "verbal_reasoning", label: "Verbal reasoning" },
  { key: "abstract_reasoning", label: "Abstract reasoning" },
  { key: "memory_recall", label: "Memory recall" },
] as const

function domainLabel(domains: Any, key: string) {
  return domains?.[key]?.label || INTERPRETATION_DOMAINS.find((item) => item.key === key)?.label || key.replaceAll("_", " ")
}

export function IQScaleHero({ iq }: { iq: Any }) {
  const traitenceIq = iq?.traitence_iq || iq?.iq_estimate || {}
  const score = Number(traitenceIq.score)
  if (!Number.isFinite(score)) return null

  const min = Number(traitenceIq.scale_min ?? 70)
  const marks = [0, 1, 2, 3, 4].map((i) => Math.round(min + i * 20))
  const span = marks[marks.length - 1] - min || 80
  const numericWidth = 80
  const position = Math.max(0, Math.min(100, ((score - min) / span) * numericWidth))
  const markLeft = (mark: number) => `${((mark - min) / span) * numericWidth}%`

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-card p-6 md:p-8"
      aria-labelledby="traitence-iq-title"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="shrink-0">
          <p id="traitence-iq-title" className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {traitenceIq.name || "IQ by Traitence"}
          </p>
          <div className="mt-3 flex items-end gap-2">
            <motion.span
              className="text-6xl font-semibold tabular-nums tracking-tight md:text-7xl"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {Math.round(score)}
            </motion.span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            This is your Traitence score - a friendly snapshot based on how you did on this set of questions. Your 0-100 score below shows the details.
          </p>
        </div>

        <div className="w-full lg:max-w-2xl">
          <div
            className="relative h-3 rounded-full bg-muted"
            role="img"
            aria-label={`${traitenceIq.name || "IQ by Traitence"} score ${score.toFixed(1)} on a scale from ${Math.round(min)} upwards`}
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/60 via-primary to-accent"
              style={{ width: `${position}%` }}
            />
            {marks.map((mark) => (
              <span
                key={mark}
                className="absolute -bottom-1.5 h-2 w-0.5 rounded-full bg-muted-foreground/50"
                style={{ left: markLeft(mark) }}
              />
            ))}
            <motion.div
              className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-card bg-primary shadow-lg ring-1 ring-primary/30"
              initial={{ left: "0%", opacity: 0, scale: 0.8 }}
              animate={{ left: `${position}%`, opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 70, damping: 16, delay: 0.2 }}
            />
          </div>
          <div className="relative mt-4 h-4 text-xs text-muted-foreground">
            {marks.map((mark, i) => (
              <span
                key={mark}
                className={cn("absolute tabular-nums", i === 0 ? "left-0" : "-translate-x-1/2")}
                style={{ left: i === 0 ? undefined : markLeft(mark) }}
              >
                {mark}
              </span>
            ))}
            <span aria-label="and above" className="absolute right-0 text-sm leading-none">∞</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Your marker: {score.toFixed(1)}</span>
            <span>A personal snapshot, not a clinical score</span>
          </div>
        </div>
      </div>
    </motion.section>
  )
}

function StringList({ title, items, tone = "default" }: { title: string; items?: string[]; tone?: "default" | "muted" }) {
  if (!items?.length) return null
  return (
    <div className="mt-4">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</div>
      <ul className="mt-2 flex flex-col gap-2">
        {items.map((item, i) => (
          <li key={i} className={cn("flex gap-3 rounded-2xl bg-background px-4 py-3 text-sm leading-relaxed", tone === "muted" && "text-muted-foreground")}>
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProseCard({ title, text }: { title: string; text?: string }) {
  if (!text) return null
  return (
    <div className="rounded-3xl bg-card p-6">
      <h4 className="text-base font-semibold tracking-tight">{title}</h4>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  )
}

function StringListCard({ title, items, icon: Icon, tone = "default" }: { title: string; items?: string[]; icon: any; tone?: "default" | "muted" }) {
  if (!items?.length) return null
  return (
    <div className="rounded-3xl bg-card p-6">
      <div className={cn("flex items-center gap-2 text-sm font-medium", tone === "muted" ? "text-muted-foreground" : "text-primary")}><Icon className="size-4" />{title}</div>
      <div className="mt-2 flex flex-col gap-2">
        {items.map((item, i) => (
          <div key={i} className={cn("flex gap-3 rounded-2xl bg-background px-4 py-3 text-sm leading-relaxed", tone === "muted" && "text-muted-foreground")}>
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function InterpretationSection({ interpretation, domains }: { interpretation?: IQInterpretation | null; domains: Any }) {
  if (!interpretation) return null
  const domainAnalysis = interpretation.domain_analysis || {}
  return (
    <section className="flex flex-col gap-5" aria-labelledby="iq-interpretation-title">
      <div className="rounded-3xl bg-card p-6 md:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><BookOpen className="size-4" />Your personal insights</div>
        <h2 id="iq-interpretation-title" className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
          {interpretation.report_title || "Your Thinking Snapshot"}
        </h2>
        <p className="mt-4 text-pretty leading-relaxed text-foreground/90">{interpretation.executive_summary}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{interpretation.overall_interpretation}</p>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-xl font-semibold tracking-tight">A look at each skill area</h3>
        <p className="text-sm text-muted-foreground">Each area is looked at on its own, based on how you did here — just a helpful snapshot, not a label.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {INTERPRETATION_DOMAINS.map(({ key }) => {
            const item = domainAnalysis[key]
            if (!item) return null
            return (
              <article key={key} className="rounded-3xl bg-card p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-lg font-semibold tracking-tight">{domainLabel(domains, key)}</h4>
                  {item.relative_position && <span className="text-xs font-medium uppercase tracking-[0.12em] text-primary">{item.relative_position}</span>}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.interpretation}</p>
                <StringList title="What stood out" items={item.observed_strengths} />
                <StringList title="Ways to grow" items={item.development_opportunities} />
                <StringList title="A small note" items={item.limitations} tone="muted" />
              </article>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StringListCard title="What you're doing well" items={interpretation.cognitive_strengths} icon={TrendingUp} />
        <StringListCard title="Room to grow" items={interpretation.development_areas} icon={Lightbulb} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ProseCard title="How difficulty felt" text={interpretation.difficulty_analysis} />
        <ProseCard title="Your memory recall" text={interpretation.memory_analysis} />
        <ProseCard title="A note on your pace" text={interpretation.response_time_analysis} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <StringListCard title="Friendly tips for you" items={interpretation.personalised_recommendations} icon={Lightbulb} />
        <StringListCard title="A few gentle notes" items={interpretation.interpretation_limitations} icon={Info} tone="muted" />
      </div>

      {interpretation.closing_note && (
        <p className="rounded-3xl bg-card p-6 text-sm leading-relaxed text-foreground/90 md:p-8">{interpretation.closing_note}</p>
      )}
    </section>
  )
}

function Stat({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl bg-card p-5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="size-4 text-primary" />{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  )
}

function Bar({ label, value, tone = "bg-primary", hint }: { label: string; value: number; tone?: string; hint?: string }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">{v.toFixed(0)} / 100{hint ? ` · ${hint}` : ""}</span>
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
  if (q.correct) return "got-it"
  if (q.user_answer === null || q.user_answer === undefined || q.user_answer === "") return "skipped"
  return "good-try"
}

function memoryPositions(q: Any) {
  const mem = q?.memory || {}
  const target = String(mem.target || q?.correct_answer || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase()
  const response = String(mem.response || q?.user_answer || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase()
  const length = Math.max(target.length, response.length)
  return Array.from({ length }, (_, i) => ({
    position: i + 1,
    target: target[i] ?? "",
    entered: response[i] ?? "",
    matched: Boolean(target[i] && target[i] === response[i]),
  }))
}

function MemoryRecallReview({ q, st }: { q: Any; st: string }) {
  const mem = q?.memory || {}
  const cells = memoryPositions(q)
  const matched = cells.filter((cell) => cell.matched).length
  const shown = cells.map((cell) => cell.target).join("")
  const entered = cells.map((cell) => cell.entered).join("")
  const isNumber = /^\d+$/.test(shown)
  const source = mem.source_question != null ? ` · shown before Q${mem.source_question}` : ""

  return (
    <div className="mt-4 flex flex-col gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/5 px-4 py-3 text-sm">
          <div className="text-[11px] font-medium text-emerald-700">{isNumber ? "Number" : "Figure"} shown to you · best answer{source}</div>
          <div className="mt-1 font-semibold tracking-[0.3em]">{shown || "—"}</div>
        </div>
        <div className={cn("rounded-2xl border px-4 py-3 text-sm", st === "got-it" ? "border-emerald-500/40 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5")}>
          <div className={cn("text-[11px] font-medium", st === "got-it" ? "text-emerald-700" : "text-amber-700")}>What you entered</div>
          <div className="mt-1 font-semibold tracking-[0.3em]">{entered || "Skipped this one"}</div>
        </div>
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">What was in each position</div>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {cells.map((cell) => (
            <div key={cell.position} className={cn("rounded-2xl border px-2 py-3 text-center", cell.matched ? "border-emerald-500/40 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5")}>
              <div className="text-[10px] text-muted-foreground">Position {cell.position}</div>
              <div className="mt-1 flex items-center justify-center gap-1 text-sm font-semibold tabular-nums">
                <span>{cell.target || "—"}</span>
                <span className="text-xs font-normal text-muted-foreground">→</span>
                <span>{cell.entered || "—"}</span>
              </div>
              <div className={cn("mt-1 text-[10px] font-medium", cell.matched ? "text-emerald-700" : "text-amber-700")}>
                {cell.matched ? "Matched" : "Different"}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="text-xs text-muted-foreground">
        {matched} of {cells.length} positions matched · {mem.ordered_characters_retained ?? 0} characters kept in order · {mem.character_retention != null ? `${Number(mem.character_retention).toFixed(0)}%` : "N/A"} retention
      </div>
    </div>
  )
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
          st === "got-it" && "bg-emerald-500/10 text-emerald-700",
          st === "good-try" && "bg-amber-500/10 text-amber-700",
          st === "skipped" && "bg-muted text-muted-foreground")}>
          {st === "got-it" ? <CheckCircle2 className="size-3.5" /> : st === "good-try" ? <XCircle className="size-3.5" /> : <MinusCircle className="size-3.5" />}
          {st === "got-it" ? "You got it" : st === "good-try" ? "Good try" : "Skipped"}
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
                isUser && !isCorrect && "border-amber-500/40 bg-amber-500/5",
                !isCorrect && !(isUser && !isCorrect) && "border-border bg-background")}>
                <span className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                  isCorrect ? "bg-emerald-500 text-white" : isUser ? "bg-amber-500 text-white" : "bg-muted text-muted-foreground")}>
                  {String.fromCharCode(65 + i)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="leading-relaxed">{opt}</div>
                  <div className="mt-1 flex gap-2 text-[11px]">
                    {isCorrect && <span className="font-medium text-emerald-700">Best answer</span>}
                    {isUser && !isCorrect && <span className="font-medium text-amber-700">Your choice</span>}
                    {isUser && isCorrect && <span className="font-medium text-emerald-700">Your choice</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {isMemory && <MemoryRecallReview q={q} st={st} />}

      {!isMemory && st !== "got-it" && (
        <div className="mt-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Your choice: </span>
          {q.user_answer ? String(q.user_answer) : <span className="italic">Skipped this one</span>}
        </div>
      )}

      <div className="mt-4 rounded-2xl bg-muted/50 p-4">
        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">How to approach it</div>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">{q.explanation || "We're preparing a friendly explanation for this one."}</p>
      </div>
    </article>
  )
}

export function IQResultsDashboard({ assessment, iq, interpretation, snapshot, identitySection }: { assessment: Assessment; iq: Any; interpretation?: IQInterpretation | null; snapshot?: string; identitySection?: any }) {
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
    { key: "numerical_reasoning", label: "Numerical", score: Number(domains?.numerical_reasoning?.score ?? 0) },
    { key: "logical_reasoning", label: "Logical", score: Number(domains?.logical_reasoning?.score ?? 0) },
    { key: "verbal_reasoning", label: "Verbal", score: Number(domains?.verbal_reasoning?.score ?? 0) },
    { key: "abstract_reasoning", label: "Abstract", score: Number(domains?.abstract_reasoning?.score ?? 0) },
    { key: "memory_recall", label: "Memory recall", score: Number(domains?.memory_recall?.score ?? memory?.sequential_memory_score ?? 0) },
  ]
  const diff = accuracy?.difficulty_wise_accuracy || {}

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat icon={Brain} label="Questions you answered" value={`${overall.answered ?? 0} / ${overall.total_questions ?? 0}`} sub={`${overall.correct ?? 0} got right · ${overall.answered_but_not_correct ?? 0} to learn from · ${overall.unanswered ?? 0} skipped`} />
        <Stat icon={Gauge} label="Your overall score" value={`${Number(overall.weighted_cognitive_score ?? 0).toFixed(1)} / 100`} sub="Based on your answers across thinking and memory questions" />
        <Stat icon={Target} label="How many you got right" value={`${Number(accuracy.cognitive_accuracy_percent ?? 0).toFixed(1)}%`} sub={`${overall.cognitive_correct ?? 0} of ${overall.cognitive_questions ?? 0} thinking questions (memory counted separately)`} />
        <Stat icon={Clock} label="Your pace" value={timing.average_response_time_seconds != null ? `${Number(timing.average_response_time_seconds).toFixed(1)}s` : "N/A"} sub={timing.average_cognitive_response_time_seconds != null ? `About ${Number(timing.average_cognitive_response_time_seconds).toFixed(1)}s per thinking question` : "Timing wasn’t recorded this time"} />
        <Stat icon={Zap} label="Focus & flow" value={eff.efficiency_index != null ? `${Number(eff.efficiency_index).toFixed(1)} / 100` : "N/A"} sub={eff.correct_per_minute != null ? `${Number(eff.correct_per_minute).toFixed(2)} right answers per min (just a pace snapshot)` : "A gentle pace snapshot"} />
      </section>

      {identitySection}

      {snapshot ? (
        <section className="rounded-3xl bg-card p-6 md:p-8" aria-labelledby="iq-snapshot-title">
          <h2 id="iq-snapshot-title" className="text-2xl font-semibold tracking-tight">Profile snapshot</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-pretty leading-relaxed text-muted-foreground">
            {snapshot
              .split(/\n+/)
              .map((line) => line.replace(/^[\s\-*•\d.]+/, "").trim())
              .filter(Boolean)
              .map((line, i) => (
                <li key={i}>{line}</li>
              ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-3xl bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-primary"><Info className="size-4" />How your score is worked out</div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your score is {Number(overall.weighted_cognitive_score ?? 0).toFixed(1)} out of 100, based on how you did across the thinking and memory-recall questions (harder questions count a little more). Memory recall is included as its own area, and you can earn partial credit when parts of a sequence are right. Skipped questions simply don’t add points — no penalty, just a chance to try them next time.
        </p>
      </section>

      <InterpretationSection interpretation={interpretation} domains={domains} />

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-3xl bg-card p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold tracking-tight">Reasoning profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">Normalized domain scores (0-100), including memory recall.</p>
          <div className="mt-4"><Radar items={domainItems} /></div>
        </div>
        <div className="rounded-3xl bg-card p-6 lg:col-span-3">
          <h2 className="text-xl font-semibold tracking-tight">Domain breakdown</h2>
          <div className="mt-5 flex flex-col gap-5">
            {domainItems.map((d) => <Bar key={d.key} label={domains?.[d.key]?.label || d.label} value={d.score} hint={`${domains?.[d.key]?.correct ?? 0}/${domains?.[d.key]?.total_questions ?? 0} correct`} />)}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-card p-6">
          <h3 className="text-lg font-semibold tracking-tight">Problem-solving & consistency</h3>
          <div className="mt-5 flex flex-col gap-5">
            <Bar label="Problem-solving performance" value={Number(ps.score ?? 0)} tone="bg-foreground/80" />
            <Bar label="Cognitive consistency" value={Number(cons.score ?? 0)} tone="bg-primary/80" />
            <p className="text-xs leading-relaxed text-muted-foreground">{cons.label || "Consistency is calculated from cross-domain accuracy spread."} Problem-solving is based on moderate/hard items across domains (including memory recall).</p>
          </div>
        </div>
        <div className="rounded-3xl bg-card p-6">
          <h3 className="text-lg font-semibold tracking-tight">Difficulty-wise accuracy</h3>
          <div className="mt-5 flex flex-col gap-5">
            {(["easy","moderate","hard"] as const).map((lvl) => (
              <Bar key={lvl} label={`${lvl[0].toUpperCase()+lvl.slice(1)} (${diff?.[lvl]?.correct ?? 0}/${diff?.[lvl]?.total ?? 0})`} value={Number(diff?.[lvl]?.accuracy_percent ?? 0)} />
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Skipped questions just don’t add points — no penalty at all.</p>
        </div>
        <div className="rounded-3xl bg-card p-6">
          <h3 className="text-lg font-semibold tracking-tight">Memory performance</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-background p-4"><div className="text-xs text-muted-foreground">Character retention</div><div className="mt-1 text-xl font-semibold">{memory.memory_retention_percent != null ? `${memory.memory_retention_percent}%` : "N/A"}</div></div>
            <div className="rounded-2xl bg-background p-4"><div className="text-xs text-muted-foreground">Recall indicator</div><div className="mt-1 text-xl font-semibold">{memory.sequential_memory_score != null ? `${memory.sequential_memory_score} / 100` : "N/A"}</div></div>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            {(memory.exercises || []).map((ex: any, i: number) => (
              <div key={i} className="rounded-2xl border border-border p-3 text-sm">
                <div className="flex items-center justify-between"><span className="font-medium">Recall exercise {i + 1}{ex.source_question ? ` · shown before Q${ex.source_question}` : ""}</span><span className={cn("text-xs", ex.exact_match ? "text-primary" : "text-muted-foreground")}>{ex.exact_match ? "Exact match" : "Partial / missed"}</span></div>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"><span className="text-muted-foreground">Shown:</span><span className="font-semibold tracking-[0.25em]">{String(ex.target ?? "") || "—"}</span><span className="text-muted-foreground">You entered:</span><span className="font-semibold tracking-[0.25em]">{String(ex.response ?? "") || "—"}</span></div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {String(ex.target ?? "").split("").map((ch: string, j: number) => {
                    const value = String(ex.response ?? "")[j] ?? ""
                    const ok = Boolean(value && value === ch)
                    return <span key={j} className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", ok ? "bg-emerald-500/10 text-emerald-700" : "bg-amber-500/10 text-amber-700")}>{j + 1}: {ch} → {value || "—"}</span>
                  })}
                </div>
                <div className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-3"><span>Characters in order: <span className="font-medium text-foreground">{ex.ordered_characters_retained ?? 0}/{ex.target_length ?? 0}</span></span><span>Positions that matched: <span className="font-medium text-foreground">{ex.correct_positions ?? 0}/{ex.target_length ?? 0}</span></span><span>Retention: <span className="font-medium text-foreground">{ex.character_retention_percent}%</span> · Position: <span className="font-medium text-foreground">{ex.positional_accuracy_percent}%</span></span></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{memory.note}</p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-card p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-primary"><TrendingUp className="size-4" /> Where you shined</div>
          <ul className="mt-4 flex flex-col gap-3">
            {strengths.map((s: any) => (
              <li key={s.domain} className="flex items-center justify-between rounded-2xl bg-background px-4 py-3"><span className="font-medium">{s.label}</span><span className="tabular-nums text-muted-foreground">{Number(s.score).toFixed(1)} / 100</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-card p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground"><Lightbulb className="size-4 text-primary" /> Room to grow</div>
          <ul className="mt-4 flex flex-col gap-3">
            {improvements.map((s: any) => (
              <li key={s.domain} className="flex items-center justify-between rounded-2xl bg-background px-4 py-3"><span className="font-medium">{s.label}</span><span className="tabular-nums text-muted-foreground">{Number(s.score).toFixed(1)} / 100</span></li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">These are just areas from this attempt where a little practice could go a long way — not fixed labels.</p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">A closer look at each question</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">A friendly walkthrough of every question — what it was asking, the best answer, and a simple approach you can reuse next time.</p>
        </div>
        <div className="flex flex-col gap-4">
          {perQuestion.map((q: any) => <QuestionReview key={q.number} q={q} />)}
        </div>
      </section>

      <p className="text-xs leading-relaxed text-muted-foreground">{iq?.disclaimer || "This is a friendly snapshot of how you did on this set of questions — not a clinical score or a fixed measure of your abilities."}</p>
    </div>
  )
}
