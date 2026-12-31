"use client"

import { motion } from "motion/react"
import { CalendarDays, Compass, Eye, Layers, Milestone, Quote, Sparkles, Target } from "lucide-react"

type EnhancedInsights = Record<string, any>

const SECTIONS: { key: string; title: string; intro: string; Icon: typeof Sparkles }[] = [
  {
    key: "hidden_behavioural_insights",
    title: "Hidden behavioural insights",
    intro: "Patterns and contradictions across your answers you may not have spotted.",
    Icon: Eye,
  },
  {
    key: "what_makes_you_different",
    title: "What makes you different",
    intro: "The distinctive combination of strengths and weaknesses in this profile.",
    Icon: Sparkles,
  },
  {
    key: "blind_spots",
    title: "Your blind spots",
    intro: "Behaviours you may overlook, tied to what you actually answered.",
    Icon: Compass,
  },
  {
    key: "strength_utilisation",
    title: "Using your strengths",
    intro: "How your strongest dimensions can support the weaker ones.",
    Icon: Layers,
  },
  {
    key: "answers_reveal_together",
    title: "What your answers reveal together",
    intro: "A cross-question read rather than answer-by-answer interpretations.",
    Icon: Quote,
  },
]

export function EnhancedInsights({
  insights,
  accent,
  soft,
}: {
  insights: EnhancedInsights | null | undefined
  accent: string
  soft: string
}) {
  const data = insights && typeof insights === "object" ? insights : {}
  const proseSections = SECTIONS.filter((section) => typeof data[section.key] === "string" && data[section.key].trim())
  const plan = Array.isArray(data.seven_day_action_plan) ? data.seven_day_action_plan : []
  const examples: Record<string, unknown> =
    data.real_life_examples && typeof data.real_life_examples === "object" ? data.real_life_examples : {}
  const exampleEntries = Object.entries(examples).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && Boolean(entry[1].trim()),
  )
  const milestone = data.next_milestone && typeof data.next_milestone === "object" ? data.next_milestone : {}

  if (!proseSections.length && !plan.length && !exampleEntries.length && !Object.keys(milestone).length) {
    return null
  }

  return (
    <section aria-labelledby="enhanced-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="enhanced-title" className="text-3xl font-semibold tracking-tight">
          Deeper dive
        </h2>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          AI-written analysis grounded in your scores and selected answers — contradictions, blind spots, real-life
          examples and a concrete plan for the week ahead.
        </p>
      </div>

      {proseSections.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {proseSections.map(({ key, title, intro, Icon }, i) => (
            <motion.article
              key={key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (i % 2) * 0.07, type: "spring", stiffness: 150, damping: 22 }}
              className="flex flex-col gap-3 rounded-3xl bg-card p-6"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex size-9 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: soft, color: accent }}
                  aria-hidden="true"
                >
                  <Icon className="size-4" />
                </span>
                <h3 className="text-lg font-semibold">{title}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{intro}</p>
              <p className="text-pretty leading-relaxed text-foreground/90">{data[key]}</p>
            </motion.article>
          ))}
        </div>
      ) : null}

      {plan.length ? (
        <div className="rounded-3xl bg-card p-6 md:p-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span
                className="flex size-9 items-center justify-center rounded-2xl"
                style={{ backgroundColor: soft, color: accent }}
                aria-hidden="true"
              >
                <CalendarDays className="size-4" />
              </span>
              <h3 className="text-xl font-semibold">Personalised 7-day action plan</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Small daily exercises shaped around your weakest dimensions.
            </p>
          </div>
          <ol className="mt-6 grid gap-3 md:grid-cols-2">
            {plan.map((item: any, i: number) => (
              <li key={i} className="flex gap-3 rounded-2xl bg-background/70 p-4">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
                  style={{ backgroundColor: accent, color: "var(--background)" }}
                >
                  {i + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {item.day || `Day ${i + 1}`}
                    {item.focus ? ` · ${item.focus}` : ""}
                  </span>
                  <p className="text-sm leading-relaxed text-foreground/90">{item.exercise}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {exampleEntries.length ? (
        <div className="rounded-3xl bg-card p-6 md:p-8">
          <h3 className="text-xl font-semibold">Real-life behavioural examples</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            How this pattern can show up beyond the assessment screen.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {exampleEntries.map(([key, value]) => (
              <div key={key} className="rounded-2xl bg-background/70 p-4">
                <h4 className="text-sm font-semibold capitalize">{key.replace(/_/g, " ")}</h4>
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">{value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {Object.keys(milestone).length ? (
        <div className="rounded-3xl p-6 md:p-8" style={{ backgroundColor: soft }}>
          <div className="flex items-center gap-3">
            <span
              className="flex size-9 items-center justify-center rounded-2xl bg-card"
              style={{ color: accent }}
              aria-hidden="true"
            >
              <Milestone className="size-4" />
            </span>
            <h3 className="text-xl font-semibold">Your next milestone</h3>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {milestone.target ? (
              <div className="rounded-2xl bg-card p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Target className="size-3.5" /> Target
                </div>
                <p className="mt-2 text-sm leading-relaxed">{milestone.target}</p>
              </div>
            ) : null}
            {milestone.measure ? (
              <div className="rounded-2xl bg-card p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How to track it</h4>
                <p className="mt-2 text-sm leading-relaxed">{milestone.measure}</p>
              </div>
            ) : null}
            {milestone.next_assessment_look ? (
              <div className="rounded-2xl bg-card p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  In your next assessment
                </h4>
                <p className="mt-2 text-sm leading-relaxed">{milestone.next_assessment_look}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}
