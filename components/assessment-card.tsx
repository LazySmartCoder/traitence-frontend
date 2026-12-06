"use client"

import { motion } from "motion/react"
import { ArrowUpRight, Hash, ListChecks } from "lucide-react"
import Link from "next/link"
import { categoryLabel, type Assessment } from "@/lib/assessments"
import { blobPath } from "@/lib/blob"
import type { AssessmentResult } from "@/lib/scoring"
import type { Progress } from "@/lib/store"
import { MODULE_BY_CODE, moduleCodeForSlug } from "@/lib/module-codes"

interface Props {
  assessment: Assessment
  record?: { progress: Progress | null; result: AssessmentResult | null }
}

export function AssessmentCard({ assessment: a, record }: Props) {
  const code = moduleCodeForSlug(a.slug)
  const total = code ? MODULE_BY_CODE[code].questionCount : a.questionCount ?? a.questions.length
  const status = record?.progress
    ? `Resume · ${Object.keys(record.progress.answers).length}/${total}`
    : record?.result
      ? "Report ready"
      : null
  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
      <Link
        href={record?.result && !record.progress ? `/assessments/${code ?? a.slug}/results` : `/assessments/${code ?? a.slug}`}
        className="group relative flex h-full min-h-56 flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-card p-6 transition-colors hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 size-40 transition-transform duration-700 ease-out group-hover:-translate-x-3 group-hover:translate-y-3 group-hover:rotate-45 group-hover:scale-125"
        >
          <path d={blobPath(a.seed)} fill="var(--accent)" opacity="0.55" />
          <path d={blobPath(a.seed + 5, { radius: 60 })} fill="none" stroke="var(--primary)" strokeWidth="1.2" />
        </svg>
        <div className="relative flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">{categoryLabel(a.category)}</span>
          {status && (
            <span className="rounded-full bg-foreground px-2.5 py-1 text-xs font-medium text-background">{status}</span>
          )}
        </div>
        <div className="relative flex flex-col gap-2">
          <h3 className="text-xl font-semibold tracking-tight">{a.title}</h3>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{a.tagline}</p>
        </div>
        <div className="relative mt-auto flex items-center justify-between text-sm">
          <div className="flex items-center gap-3 text-muted-foreground">
            {code && (
              <span className="flex items-center gap-1.5">
                <Hash className="size-3.5" aria-hidden="true" />
                {code}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <ListChecks className="size-3.5" aria-hidden="true" />
              {total} questions
            </span>
          </div>
          <span className="flex size-9 items-center justify-center rounded-full bg-background transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
