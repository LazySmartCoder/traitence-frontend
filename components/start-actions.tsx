"use client"

import { ArrowRight, FileText, RotateCcw } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { clearProgress, useHydrated, useProgress, useResult } from "@/lib/store"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { apiFetch } from "@/lib/api-client"
import { API_BASE_URL } from "@/lib/api-config"

export function StartActions({ slug, total, href }: { slug: string; total: number; href?: string }) {
  const router = useRouter()
  const code = moduleCodeForSlug(slug)
  const hydrated = useHydrated()
  const progress = useProgress(slug)
  const result = useResult(slug)
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const primary = "group flex items-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:opacity-70 disabled:pointer-events-none"
  const secondary = "flex items-center gap-2 rounded-full border border-border bg-card px-5 py-3.5 text-sm font-medium transition-colors hover:border-foreground/40"

  if (!hydrated) return <div className="h-14" />

  const answered = progress ? Object.keys(progress.answers).length : 0
  const takeHref = href ?? `/assessments/${code ?? slug}/take`
  const clearVariant = () => {
    try {
      window.localStorage.removeItem(`traitence:iq-bank:${slug}`)
      window.localStorage.removeItem(`traitence:iq-variant:${slug}`)
      if (code) {
        window.localStorage.removeItem(`traitence:bank:${code}`)
        window.localStorage.removeItem(`traitence:bank-variant:${code}`)
        window.localStorage.removeItem(`traitence:bank-time:${code}`)
      }
    } catch {}
  }
  const beginFresh = async () => {
    if (starting) return
    setStarting(true)
    setStartError(null)
    clearProgress(slug)
    clearVariant()
    if (code) {
      try {
        const res = await apiFetch(`/assessments/${code}/variant/`, { cache: "no-store" })
        const json = await res.json().catch(() => null)
        if (!res.ok) throw new Error((json as any)?.detail || `Failed to prepare assessment (${res.status})`)
        if (json?.questions) {
          const key = code === "IQ" ? `traitence:iq-variant:${slug}` : `traitence:bank-variant:${code}`
          window.localStorage.setItem(key, JSON.stringify(json))
        } else {
          throw new Error("Failed to prepare assessment questions.")
        }
      } catch (e: any) {
        // Fallback to base questions as-is, but keep the error for the user.
        try {
          const baseRes = await fetch(`${API_BASE_URL}/api/${code}`, { cache: "no-store" })
          const baseJson = await baseRes.json().catch(() => null)
          if (baseRes.ok && baseJson?.questions) {
            const key = code === "IQ" ? `traitence:iq-variant:${slug}` : `traitence:bank-variant:${code}`
            window.localStorage.setItem(key, JSON.stringify({ ...baseJson, variant: false, variant_count: 0, fallback_to_base: true, variant_error: e?.message || "AI could not regenerate questions." }))
          } else {
            setStartError(e?.message || "AI could not regenerate questions.")
            setStarting(false)
            return
          }
        } catch {
          setStartError(e?.message || "AI could not regenerate questions.")
          setStarting(false)
          return
        }
      }
    }
    router.push(takeHref)
    setStarting(false)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {progress ? (
        <Link href={takeHref} className={primary}>
          {`Resume at question ${progress.index + 1}`}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      ) : (
        <button type="button" onClick={beginFresh} disabled={starting} className={primary}>
          {starting ? "Preparing..." : result ? "Take it again" : "Begin assessment"}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </button>
      )}
      {progress && (
        <button type="button" onClick={beginFresh} disabled={starting} className={secondary}>
          <RotateCcw className="size-4" aria-hidden="true" />
          {starting ? "Preparing..." : "Start over"}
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
          {answered} of {total} answered - saved {new Date(progress.updatedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        </p>
      )}
      {startError && <p className="w-full text-sm text-red-600">{startError}</p>}
    </div>
  )
}
