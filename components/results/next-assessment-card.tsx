"use client"

import { ArrowRight, Compass, Sparkles } from "lucide-react"
import Link from "next/link"

import { MODULES } from "@/lib/module-codes"
import { cn } from "@/lib/utils"

type Suggestion = {
  code?: string
  slug?: string
  name?: string
  reason?: string
  cta?: string
}

const RULES: { when: string[]; pick: string; hint: string }[] = [
  { when: ["RF", "DMA", "AM", "EM", "CA"], pick: "AM", hint: "Your result hints ambition and follow-through deserve their own lens next." },
  { when: ["RF", "DMA"], pick: "SM", hint: "This pattern pairs well with a stress-response check under pressure." },
  { when: ["SM", "MR", "DSC", "FA", "CSE"], pick: "RI", hint: "After inner pressure and control, relationship patterns are a useful next mirror." },
  { when: ["EQ", "RI", "SQ"], pick: "PA", hint: "Your social-emotional answers suggest personality patterns will add useful context." },
  { when: ["PA", "DPT", "BA"], pick: "AU", hint: "A personality/behavior snapshot becomes sharper when you test authenticity next." },
  { when: ["MI", "EC", "AU", "SS", "CE", "AC", "MD"], pick: "CLO", hint: "Your values-and-character pattern points naturally to a career/life alignment check." },
  { when: ["IQ", "CQ", "SQ"], pick: "DMA", hint: "Pairing cognitive style with decision-making shows how thinking turns into choices." },
  { when: ["LP", "EM", "CLO"], pick: "AC", hint: "Leadership and drive read differently when you measure accountability alongside them." },
]

function fallbackSuggestion(moduleCode: string, moduleName: string, topLabel?: string, lowLabel?: string): Suggestion | null {
  const code = (moduleCode || "").toUpperCase()
  const catalog = MODULES.filter((m) => m.code !== code)
  if (!catalog.length) return null
  let pickedCode = "PA"
  let hint = "This gives a complementary angle on the pattern behind your answers."
  for (const rule of RULES) {
    if (rule.when.includes(code)) { pickedCode = rule.pick; hint = rule.hint; break }
  }
  if (pickedCode === code) pickedCode = "EQ"
  const picked = catalog.find((m) => m.code === pickedCode) || catalog[0]
  const a = (lowLabel || "one area").toLowerCase()
  const b = (topLabel || "your strengths").toLowerCase()
  return {
    code: picked.code,
    slug: picked.slug,
    name: picked.name,
    reason: `Based on your ${moduleName} result, especially how ${a} and ${b} showed up in this attempt, ${hint} It builds on your raw answers instead of repeating the same lens.`,
    cta: `Try ${picked.name}`,
  }
}

export function NextAssessmentCard({
  moduleCode,
  moduleName,
  suggestion,
  topLabel,
  lowLabel,
  accent,
  soft,
  className,
}: {
  moduleCode: string
  moduleName: string
  suggestion?: Suggestion | null
  topLabel?: string
  lowLabel?: string
  accent?: string
  soft?: string
  className?: string
}) {
  const s = (suggestion && suggestion.slug && suggestion.name ? suggestion : null) || fallbackSuggestion(moduleCode, moduleName, topLabel, lowLabel)
  if (!s?.slug || !s?.name) return null
  const href = `/assessments/${s.slug}`
  return (
    <section
      aria-label="Recommended next assessment"
      className={cn("relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 md:p-7", className)}
      style={{ ["--na-accent" as any]: accent || "#244b37", ["--na-soft" as any]: soft || "#dcefe4" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full blur-3xl" style={{ background: "var(--na-soft)" }} />
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl text-[color:var(--na-accent)] ring-1 ring-border/70" style={{ background: "var(--na-soft)" }}>
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Sparkles className="size-3" aria-hidden="true" />
                TraitenceAI-suggested next step
              </span>
              <span className="text-[11px] text-muted-foreground">Based on this result & your answers</span>
            </div>
            <h3 className="text-balance text-xl font-semibold tracking-tight md:text-2xl">
              Next up: <span style={{ color: "var(--na-accent)" }}>{s.name}</span>
            </h3>
            <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{s.reason}</p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.99]"
          style={{ background: "var(--na-accent)" }}
        >
          {s.cta || "Explore this assessment"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
