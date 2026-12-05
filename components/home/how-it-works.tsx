import Link from "next/link"
import { assessments, categories } from "@/lib/assessments"
import { MorphBlob } from "../morph-blob"

const SEEDS = [11, 23, 37, 51, 67]

function titleCase(value: string) {
  return value.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

export function HowItWorks() {
  return (
    <section className="bg-foreground py-16 text-background md:py-24" aria-labelledby="lenses-title">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="lenses-title" className="max-w-xl text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            Five lenses on the same person.
          </h2>
          <p className="max-w-sm leading-relaxed text-background/70">
            Each lens holds four assessments. Combine them to see where your thinking, temperament and habits meet.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c, i) => {
            const items = assessments.filter((a) => a.category === c.id)
            return (
              <li key={c.id}>
                <Link
                  href={`/assessments?category=${c.id}`}
                  className="group relative flex h-full min-h-60 flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-background/15 p-5 transition-colors hover:border-accent"
                >
                  <span className="relative flex size-16">
                    <MorphBlob seed={SEEDS[i]} duration={6 + i} className="absolute inset-0 size-16" />
                  </span>
                  <div className="relative flex flex-col gap-2">
                    <h3 className="text-xl font-semibold">{c.label}</h3>
                    <p className="text-sm leading-relaxed text-background/70">{c.blurb}</p>
                    <p className="text-xs text-accent">{items.map((a) => titleCase(a.title)).join(" · ")}</p>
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
