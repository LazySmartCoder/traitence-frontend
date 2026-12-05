import Link from "next/link"
import { Brain, CircleUser, HeartPulse, Route, Shield } from "lucide-react"
import { categories } from "@/lib/assessments"
import { MorphBlob } from "../morph-blob"

const SEEDS = [11, 23, 37, 51, 67]
const ICONS = {
  intelligence: Brain,
  personality: CircleUser,
  psychology: HeartPulse,
  behaviour: Route,
  "mental-strength": Shield,
} as const
const MEANINGS: Record<string, string> = {
  intelligence: "Understand how you learn, solve problems, and make sense of new ideas.",
  personality: "See what drives you, what you value, and how you naturally show up.",
  psychology: "Understand how you process emotions, pressure, and your inner world.",
  behaviour: "See how you act in real moments — from choices to communication and habits.",
  "mental-strength": "Understand how you stay focused, steady, and resilient when things get hard.",
}

export function HowItWorks() {
  return (
    <section className="bg-foreground py-16 text-background md:py-24" aria-labelledby="lenses-title">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="lenses-title" className="max-w-xl text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            What each lens reveals about you.
          </h2>
          <p className="max-w-sm leading-relaxed text-background/70">
            Five perspectives, each answering a different personal question — together, a clearer picture of you.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c, i) => {
            const Icon = ICONS[c.id]
            return (
              <li key={c.id}>
                <Link
                  href={`/assessments?category=${c.id}`}
                  className="group relative flex h-full min-h-56 flex-col gap-5 overflow-hidden rounded-3xl border border-background/15 p-5 transition-colors hover:border-accent"
                >
                  <span className="relative flex size-14 items-center justify-center">
                    <MorphBlob seed={SEEDS[i]} duration={6 + i} className="absolute inset-0 size-14" />
                    <Icon className="relative size-6 text-foreground/75" aria-hidden="true" />
                  </span>
                  <div className="relative mt-auto flex flex-col gap-2">
                    <h3 className="text-xl font-semibold">{c.label}</h3>
                    <p className="text-sm leading-relaxed text-background/75">{MEANINGS[c.id] ?? c.blurb}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
