"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ArrowUpRight, Star } from "lucide-react"
import { assessments, categoryLabel } from "@/lib/assessments"
import { MODULES, slugForCode } from "@/lib/module-codes"
import { loadUpvotes } from "../assessment-upvotes"

const RANKED_SOURCES = MODULES.flatMap((m) => {
  const slug = slugForCode(m.code)
  const assessment = assessments.find((a) => a.slug === slug)
  return assessment ? [{ code: m.code, order: m.n, assessment }] : []
})

export function TrendingAssessments() {
  const [upvotes, setUpvotes] = useState<Record<string, number> | null>(null)

  useEffect(() => {
    let active = true
    loadUpvotes().then((map) => {
      if (active) setUpvotes(map)
    })
    return () => {
      active = false
    }
  }, [])

  const topFive = useMemo(() => {
    const counts = upvotes ?? {}
    return [...RANKED_SOURCES]
      .sort((a, b) => (Number(counts[b.code]) || 0) - (Number(counts[a.code]) || 0) || a.order - b.order)
      .slice(0, 5)
  }, [upvotes])

  return (
    <section
      id="trending-assesments"
      aria-labelledby="trending-assesments-title"
      className="relative bg-background px-5 py-16 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Community favourites</p>
            <h2
              id="trending-assesments-title"
              className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl"
            >
              Trending Assesments
            </h2>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              The top five assessments ranked by upvotes on the latest shared reports.
            </p>
          </div>
          <Link
            href="/assessments"
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border/70 bg-card px-6 py-3 text-sm font-medium shadow-sm transition-colors hover:border-primary/30 hover:bg-accent md:self-auto"
          >
            See all assessments
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ol className="mt-8 flex flex-col gap-3 sm:mt-10 md:mt-14">
          {topFive.map(({ code, assessment: a }, index) => {
            const count = upvotes ? Number(upvotes[code]) || 0 : null
            return (
              <li key={code}>
                <Link
                  href={`/assessments/${code}`}
                  className="group relative flex items-center gap-4 overflow-hidden rounded-[1.75rem] border border-border/70 bg-card p-3 shadow-[0_18px_50px_-32px_rgba(20,24,21,0.28)] transition-colors hover:border-foreground/30 sm:gap-6 sm:p-4"
                >
                  <span className="w-8 shrink-0 text-center font-mono text-lg font-semibold text-muted-foreground/70 sm:w-12 sm:text-2xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="relative hidden size-16 shrink-0 overflow-hidden rounded-2xl bg-muted sm:block md:size-20">
                    <Image
                      src={`/assets/assessments/${a.slug}.jpg`}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                      <span>{categoryLabel(a.category)}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono">{code}</span>
                    </div>
                    <h3 className="mt-1 text-pretty text-base font-semibold tracking-tight sm:text-xl">{a.title}</h3>
                    <p className="mt-1 hidden text-pretty text-sm leading-relaxed text-muted-foreground md:line-clamp-1">
                      {a.tagline}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground sm:text-sm">
                      <Star className="size-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                      {count === null ? "…" : count}
                      <span className="hidden font-normal sm:inline">Upvotes</span>
                    </span>
                    <span className="flex size-9 items-center justify-center rounded-full bg-background transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
