"use client"

import { ArrowRight, FileText, RotateCcw } from "lucide-react"
import Link from "next/link"
import { clearProgress, useHydrated, useProgress, useResult } from "@/lib/store"
import { moduleCodeForSlug } from "@/lib/module-codes"

export function StartActions({ slug, total, href }: { slug: string; total: number; href?: string }) {
  const code = moduleCodeForSlug(slug)
  const hydrated = useHydrated()
  const progress = useProgress(slug)
  const result = useResult(slug)
  const primary = "group flex items-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5"
  const secondary = "flex items-center gap-2 rounded-full border border-border bg-card px-5 py-3.5 text-sm font-medium transition-colors hover:border-foreground/40"

  if (!hydrated) return <div className="h-14" />

  const answered = progress ? Object.keys(progress.answers).length : 0
  const takeHref = href ?? `/assessments/${code ?? slug}/take`
  const onStartOver = () => {
    clearProgress(slug)
    try {
      window.localStorage.removeItem(`traitence:iq-bank:${slug}`)
      if (code) window.localStorage.removeItem(`traitence:bank:${code}`)
    } catch {}
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href={takeHref} className={primary}>
        {progress ? `Resume at question ${progress.index + 1}` : result ? "Take it again" : "Begin assessment"}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
      {progress && (
        <button type="button" onClick={onStartOver} className={secondary}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Start over
        </button>
      )}
      {result && (
        <Link href={`/assessments/${code ?? slug}/results`} className={secondary}>
          <FileText className="size-4" aria-hidden="true" />
          View last report
        </Link>
      )}
      {progress && (
        <p className="w-full text-sm text-muted-foreground">
          {answered} of {total} answered · saved {new Date(progress.updatedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        </p>
      )}
    </div>
  )
}
