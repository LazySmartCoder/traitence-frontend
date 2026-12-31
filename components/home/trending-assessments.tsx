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
                  className="group relative flex items-center gap-3 overflow-hidden rounded-[1.75rem] border border-border/70 bg-card p-3 shadow-[0_18px_50px_-32px_rgba(20,24,21,0.28)] transition-colors hover:border-foreground/30 min-[380px]:gap-3.5 sm:gap-6 sm:p-4"
                >
                  <span className="hidden w-12 shrink-0 text-center font-mono text-2xl font-semibold text-muted-foreground/70 sm:block">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border/60 min-[380px]:size-24 sm:size-16 md:size-20">
                    <Image
                      src={`/assets/assessments/${a.slug}.jpg`}
                      alt=""
                      fill
                      sizes="(max-width: 379px) 80px, (max-width: 639px) 96px, (max-width: 767px) 64px, 80px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-background/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-foreground shadow-sm backdrop-blur-sm sm:hidden">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:gap-2 sm:text-xs">
                      <span className="truncate">{categoryLabel(a.category)}</span>
                      <span aria-hidden="true" className="shrink-0">&middot;</span>
                      <span className="shrink-0 font-mono">{code}</span>
                    </div>
                    <h3 className="mt-1 line-clamp-2 text-pretty text-[15px] font-semibold leading-snug tracking-tight sm:line-clamp-none sm:text-xl sm:leading-7">
                      {a.title}
                    </h3>
                    <p className="mt-1 hidden text-pretty text-sm leading-relaxed text-muted-foreground md:line-clamp-1">
                      {a.tagline}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2 sm:hidden">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
                        <Star className="size-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                        {count === null ? "…" : count}
                        <span className="font-normal">Upvotes</span>
                      </span>
                      <span className="flex size-8 items-center justify-center rounded-full border border-border/70 bg-background transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                  <div className="hidden shrink-0 items-center gap-5 sm:flex">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground">
                      <Star className="size-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                      {count === null ? "…" : count}
                      <span className="font-normal">Upvotes</span>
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
