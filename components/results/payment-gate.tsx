"use client"

import { Check, Loader2, Lock, Mail, ShieldCheck } from "lucide-react"
import { useEffect, useState } from "react"
import type { Assessment } from "@/lib/assessments"
import { sourceSlugFor } from "@/lib/assessments"
import type { SubmissionPayload } from "@/lib/store"
import { moduleCodeForSlug } from "@/lib/module-codes"
import {
  loadEmail,
  loadSubmissionPayload,
  saveEmail,
  savePaymentReceipt,
  useHydrated,
  useResult,
} from "@/lib/store"

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

interface RazorpayOrderResponse {
  order_id?: string
  already_purchased?: boolean
  purchase_id?: number
  email?: string
  amount: number
  currency: string
  key_id: string
  name?: string
  description?: string
  prefill?: { email?: string }
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void }
  }
}

type Status = "idle" | "creating" | "awaiting" | "verifying" | "error"

let razorpayLoader: Promise<boolean> | null = null

function loadRazorpay() {
  if (typeof window === "undefined") return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)
  if (razorpayLoader) return razorpayLoader
  razorpayLoader = new Promise((resolve) => {
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => {
      razorpayLoader = null
      resolve(false)
    }
    document.body.appendChild(script)
  })
  return razorpayLoader
}

function detailFrom(data: unknown, fallback: string) {
  if (data && typeof data === "object" && "detail" in data) {
    const detail = (data as { detail?: unknown }).detail
    if (typeof detail === "string") return detail
  }
  return fallback
}

export function PaymentGate({
  assessment,
  onPaid,
}: {
  assessment: Assessment
  onPaid: (email: string) => void
}) {
  const hydrated = useHydrated()
  const result = useResult(assessment.slug)
  const scoreId = result?.scoreId
  const moduleId = moduleCodeForSlug(assessment.slug)
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const [pending, setPending] = useState<RazorpayResponse | null>(null)

  useEffect(() => {
    if (!hydrated) return
    const cached = loadEmail()
    if (cached) setEmail(cached)
  }, [hydrated])

  if (!hydrated || !result) return null

  async function verifyPayment(response: RazorpayResponse) {
    setPending(response)
    setStatus("verifying")
    setError("")
    try {
      const res = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(response),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        throw new Error(detailFrom(data, "Payment could not be verified. Please try again."))
      }

      const savedEmail = typeof data.email === "string" ? data.email : email
      saveEmail(savedEmail)
      savePaymentReceipt(assessment.slug, {
        orderId: response.razorpay_order_id,
        paymentId: response.razorpay_payment_id,
        email: savedEmail,
        paidAt: Date.now(),
        purchaseId: data.purchase_id ?? null,
      })
      setPending(null)
      setStatus("idle")
      onPaid(savedEmail)
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Payment could not be verified.")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!result) return
    if (!scoreId) {
      setStatus("error")
      setError("This result has no saved score to purchase. Please complete the assessment again.")
      return
    }
    setStatus("creating")
    setError("")
    setPending(null)

    const payload: SubmissionPayload = loadSubmissionPayload(assessment.slug) ?? {
      moduleSlug: assessment.slug,
      sourceSlug: sourceSlugFor(assessment.slug),
      moduleTitle: assessment.title,
      answers: {},
      result,
      completedAt: result.completedAt,
    }

    try {
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          score_id: scoreId,
          module_id: moduleId,
          module_slug: payload.moduleSlug,
          source_slug: payload.sourceSlug,
          module_title: payload.moduleTitle,
          answers: payload.answers,
          result: payload.result,
          client_completed_at: payload.completedAt,
        }),
      })
      const order = (await response.json().catch(() => ({}))) as RazorpayOrderResponse
      if (response.ok && order?.already_purchased) {
        const savedEmail = typeof order.email === "string" ? order.email : email
        saveEmail(savedEmail)
        setStatus("idle")
        onPaid(savedEmail)
        return
      }
      if (!response.ok || !order?.order_id) {
        throw new Error(detailFrom(order, "Could not start the payment. Please try again."))
      }

      const publicKey = order.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
      if (!publicKey) {
        throw new Error("Razorpay is not configured for this site.")
      }

      const ready = await loadRazorpay()
      if (!ready || !window.Razorpay) {
        throw new Error("Could not load Razorpay. Check your connection and try again.")
      }

      const checkout = new window.Razorpay({
        key: publicKey,
        amount: order.amount,
        currency: order.currency,
        name: order.name ?? "Traitence",
        description: order.description ?? `${assessment.title} report`,
        order_id: order.order_id,
        prefill: { email: order.prefill?.email ?? email },
        theme: { color: "#244b37" },
        handler: (response: RazorpayResponse) => {
          void verifyPayment(response)
        },
        modal: {
          ondismiss: () => setStatus((current) => (current === "awaiting" ? "idle" : current)),
        },
      })
      checkout.open()
      setStatus("awaiting")
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Could not start the payment.")
    }
  }

  const busy = status === "creating" || status === "awaiting" || status === "verifying"

  return (
    <section
      className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-3xl bg-card p-6 md:p-10"
      aria-labelledby="unlock-title"
    >
      <div className="flex flex-col gap-4">
        <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 id="unlock-title" className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            Unlock your full report
          </h1>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Your answers are saved. Enter your email and pay ₹25 to view your complete{" "}
            {assessment.title} report. It will also be emailed to you.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="payment-email" className="text-sm font-medium">
          Email address
        </label>
        <input
          id="payment-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-full border border-border bg-background px-5 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
        />
        {!scoreId && (
          <p role="alert" className="text-sm text-red-600">
            This result has no saved score to purchase. Please complete the assessment again.
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !scoreId}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {status === "verifying"
            ? "Confirming payment…"
            : status === "awaiting"
              ? "Waiting for payment…"
              : status === "creating"
                ? "Starting payment…"
                : "Pay ₹25 & view report"}
        </button>
      </form>

      {status === "error" && (
        <div className="flex flex-col gap-3">
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
          {pending && (
            <button
              type="button"
              onClick={() => void verifyPayment(pending)}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium"
            >
              <Check className="size-4" aria-hidden="true" />
              Retry verification
            </button>
          )}
        </div>
      )}

      <ul className="flex flex-col gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
          Secure payment via Razorpay
        </li>
        <li className="flex items-center gap-2">
          <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
          Your report is emailed after payment
        </li>
      </ul>
    </section>
  )
}
