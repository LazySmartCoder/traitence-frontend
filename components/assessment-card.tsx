"use client"

import { motion } from "motion/react"
import { ArrowUpRight, Hash, Star } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { categoryLabel, type Assessment } from "@/lib/assessments"
import { blobPath } from "@/lib/blob"
import type { AssessmentResult } from "@/lib/scoring"
import type { Progress } from "@/lib/store"
import { MODULE_BY_CODE, moduleCodeForSlug } from "@/lib/module-codes"

interface Props {
  assessment: Assessment
  record?: { progress: Progress | null; result: AssessmentResult | null }
  upvotes?: number
}

export function AssessmentCard({ assessment: a, record, upvotes = 0 }: Props) {
  const code = moduleCodeForSlug(a.slug)
  const total = code ? MODULE_BY_CODE[code].questionCount : a.questionCount ?? a.questions.length
  const status = record?.progress
    ? `Resume \u00B7 ${Object.keys(record.progress.answers).length}/${total}`
    : null
  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
      <Link
        href={`/assessments/${code ?? a.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-colors hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="relative h-36 w-full overflow-hidden bg-muted">
          <Image
            src={`/assets/assessments/${a.slug}.jpg`}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/25 to-transparent" />
        </div>
        <div className="relative flex flex-1 flex-col gap-4 p-6">
          <svg
            viewBox="0 0 240 240"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-14 size-36 transition-transform duration-700 ease-out group-hover:-translate-x-3 group-hover:-translate-y-3 group-hover:rotate-45 group-hover:scale-125"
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
                <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {upvotes} Upvotes
              </span>
            </div>
            <span className="flex size-9 items-center justify-center rounded-full bg-background transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
