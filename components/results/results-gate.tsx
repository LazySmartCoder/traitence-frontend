"use client"

import Link from "next/link"
import { ArrowRight, Check, Loader2, Lock, Sparkles } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import type { Assessment } from "@/lib/assessments"
import { API_BASE_URL } from "@/lib/api-config"
import { loadEmail, loadPaymentReceipt, loadSession, useHydrated, useResult } from "@/lib/store"

type GateStatus = "loading" | "allowed" | "locked"

export function ResultsGate({ assessment, children }: { assessment: Assessment; children: ReactNode }) {
  const hydrated = useHydrated()
  const result = useResult(assessment.slug)
  const [status, setStatus] = useState<GateStatus>("loading")

  useEffect(() => {
    if (!hydrated) return

    if (!result) {
      setStatus("allowed")
      return
    }

    if (loadPaymentReceipt(assessment.slug)) {
      setStatus("allowed")
      return
    }

    const session = loadSession()
    const email = session?.email ?? loadEmail()
    if (!email) {
      setStatus("locked")
      return
    }

    let active = true
    fetch(`${API_BASE_URL}/api/profile/?email=${encodeURIComponent(email)}`, { cache: "no-store" })
      .then(async (res) => (res.ok ? await res.json() : null))
      .then((data) => {
        if (active) setStatus(data?.subscribed === true ? "allowed" : "locked")
      })
      .catch(() => {
        if (active) setStatus("locked")
      })

    return () => {
      active = false
    }
  }, [hydrated, assessment.slug, result])

  if (!hydrated || status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
        Preparing your report...
      </div>
    )
  }

  if (status === "allowed") return <>{children}</>

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-5 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Lock className="size-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-3">
        <span className="inline-flex items-center justify-center gap-2 self-center rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          Assessment complete
        </span>
        <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
          Your {assessment.title} report is ready
        </h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">
          Unlock this report once for {"\u20B9"}25, or subscribe to Traitence Plus for every assessment and full reports
          across the platform.
        </p>
      </div>
      <ul className="flex w-full max-w-sm flex-col gap-2 text-left text-sm text-muted-foreground">
        {["Complete score and dimension breakdown", "Plain-language interpretation of every trait", "Downloadable, shareable report"].map(
          (item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              {item}
            </li>
          ),
        )}
      </ul>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/assessments/${assessment.slug}/payment`}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 font-medium text-background transition-transform hover:-translate-y-0.5"
        >
          Unlock this report
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href="/you"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 font-medium transition-colors hover:border-foreground/40"
        >
          Go to your profile
        </Link>
      </div>
      <p className="text-xs text-muted-foreground">Secure payment via Razorpay. Cancel Traitence Plus anytime.</p>
    </section>
  )
}
