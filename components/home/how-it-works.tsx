import { Brain, CircleUser, HeartPulse, Route, Shield } from "lucide-react"
import Link from "next/link"
import { assessments, categories } from "@/lib/assessments"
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
            <span className="sr-only">Self-discovery assessments: </span>
            What each lens reveals about you.
          </h2>
          <p className="max-w-sm leading-relaxed text-background/70">
            Five perspectives, each answering a different personal question �?" together, a clearer picture of you.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c, i) => {
            const Icon = ICONS[c.id]
            const count = assessments.filter((a) => a.category === c.id).length
            return (
              <li key={c.id}>
                <Link href={`/assessments?category=${c.id}`} className="block h-full rounded-3xl">
                  <div className="relative flex h-full min-h-56 flex-col gap-5 overflow-hidden rounded-3xl border border-background/15 p-5">
                    <span className="relative flex size-14 items-center justify-center">
                      <MorphBlob seed={SEEDS[i]} duration={6 + i} className="absolute inset-0 size-14" />
                      <Icon className="relative size-6 text-foreground/75" aria-hidden="true" />
                    </span>
                    <div className="relative flex flex-col gap-2">
                      <h3 className="text-xl font-semibold">
                        {c.label}
                        {"\u00a0"}
                        <span className="whitespace-nowrap text-base font-semibold text-background">[{count}]</span>
                      </h3>
                      <p className="text-sm leading-relaxed text-background/75">{MEANINGS[c.id] ?? c.blurb}</p>
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="flex justify-center">
          <Link
            href="/assessments"
            className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-background px-8 py-3.5 text-base font-semibold text-foreground shadow-[0_12px_30px_-12px_rgba(188,232,163,0.35)] ring-1 ring-primary/10 transition-all duration-200 hover:scale-[1.03] hover:bg-background/90 motion-reduce:transition-none motion-reduce:hover:scale-100 md:px-10 md:py-4 md:text-lg"
          >
            Decode Myself
          </Link>
        </div>
      </div>
    </section>
  )
}
