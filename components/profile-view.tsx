"use client"

import { motion } from "motion/react"
import Link from "next/link"
import { assessments, categories } from "@/lib/assessments"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { useAllRecords, useHydrated } from "@/lib/store"
import { cn } from "@/lib/utils"
import { MorphBlob } from "./morph-blob"
import { TraitRadar } from "./results/trait-radar"

const SLUGS = assessments.map((a) => a.slug)

export function ProfileView() {
  const hydrated = useHydrated()
  const records = useAllRecords(SLUGS)
  if (!hydrated) return <div className="min-h-[50vh]" aria-busy="true" />

  const done = assessments.filter((a) => records[a.slug]?.result)
  const inProgress = assessments.filter((a) => records[a.slug]?.progress)
  const coverage = categories.map((c) => {
    const list = assessments.filter((a) => a.category === c.id)
    return { label: c.label, score: Math.round((100 * list.filter((a) => records[a.slug]?.result).length) / list.length) }
  })

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl bg-foreground p-6 text-background lg:col-span-2 md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-20 size-72">
            <MorphBlob seed={done.length + 3} className="size-full" />
          </div>
          <p className="relative text-sm text-background/70">Completed</p>
          <p className="relative text-7xl font-semibold tabular-nums tracking-tight">
            {done.length}
            <span className="text-3xl text-background/50">/20</span>
          </p>
          <p className="relative max-w-56 text-sm leading-relaxed text-background/70">
            {inProgress.length > 0 ? `${inProgress.length} in progress — pick up where you left off.` : "Everything is stored privately on this device."}
          </p>
        </div>
        <div className="rounded-3xl bg-card p-6 lg:col-span-3">
          <h2 className="text-xl font-semibold tracking-tight">Lens coverage</h2>
          <p className="mt-1 text-sm text-muted-foreground">How much of each lens you&apos;ve explored.</p>
          <TraitRadar data={coverage} />
        </div>
      </div>

      {categories.map((c) => (
        <section key={c.id} aria-labelledby={`sec-${c.id}`} className="flex flex-col gap-4">
          <h2 id={`sec-${c.id}`} className="text-2xl font-semibold tracking-tight">
            {c.label}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {assessments
              .filter((a) => a.category === c.id)
              .map((a, i) => {
                const r = records[a.slug]
                const top = r?.result ? [...r.result.dimensions].sort((x, y) => y.score - x.score)[0] : null
                return (
                  <motion.li key={a.slug} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                    <Link
                      href={r?.result && !r.progress ? `/assessments/${a.slug}/results` : `/assessments/${a.slug}`}
                      className={cn(
                        "flex h-full flex-col gap-3 rounded-2xl border p-5 transition-colors",
                        r?.result ? "border-transparent bg-card" : "border-dashed border-border hover:border-foreground/30",
                      )}
                    >
                      <span className="font-semibold">{a.title}</span>
                      {r?.result ? (
                        <span className="text-sm text-muted-foreground">
                          {r.result.correct ? `${r.result.overall}% correct` : `Leads with ${top?.label}`}
                        </span>
                      ) : r?.progress ? (
                        <span className="text-sm text-primary">Resume · {Object.keys(r.progress.answers).length}/{a.questions.length}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground">Not started · {a.minutes} min</span>
                      )}
                    </Link>
                  </motion.li>
                )
              })}
          </ul>
        </section>
      ))}
    </div>
  )
}
