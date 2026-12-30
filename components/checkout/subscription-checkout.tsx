"use client"

import Link from "next/link"
import { motion } from "motion/react"
import {
  ArrowRight,
  Check,
  Crown,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth"
import { loadEmail, saveEmail, savePaymentReceipt } from "@/lib/store"
import { MorphBlob } from "../morph-blob"
import { CoffeePriceComparison } from "./coffee-price-comparison"

type Status = "idle" | "creating" | "awaiting" | "verifying" | "success" | "error"

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_subscription_id?: string
  razorpay_signature?: string
}

interface SubscriptionResponse {
  subscription_id?: string
  key_id?: string
  amount?: number
  currency?: string
  name?: string
  description?: string
  prefill?: { email?: string }
  detail?: string
}

const PERKS = [
  "All 50+ assessments and their full reports",
  "TraitenceAI - chat through your results and next steps",
  "Question-by-question meaning for every answer",
  "Unlimited retakes and progress tracking",
  "Shareable evidence for your resume or LinkedIn",
  "Cancel anytime and keep your data",
] as const

const QUESTIONS = [
  "What do my results say about my strengths?",
  "What do my results say about my romantic relationships?",
  "Why do I get stressed in group settings?",
  "What career paths fit my personality?",
  "Give me a simple plan to grow this month.",
] as const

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

function TypewriterQuestions() {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState("")
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = QUESTIONS[index]
    if (!deleting && text === current) {
      const t = setTimeout(() => setDeleting(true), 1800)
      return () => clearTimeout(t)
    }
    if (deleting && text === "") {
      setDeleting(false)
      setIndex((i) => (i + 1) % QUESTIONS.length)
      return
    }
    const t = setTimeout(
      () => {
        setText(deleting ? current.slice(0, text.length - 1) : current.slice(0, text.length + 1))
      },
      deleting ? 22 : 38,
    )
    return () => clearTimeout(t)
  }, [text, deleting, index])

  return (
    <span className="text-foreground">
      {text}
      <span
        className="ml-0.5 inline-block h-[0.92em] w-[3px] translate-y-[0.1em] animate-pulse rounded-full bg-primary align-baseline"
        aria-hidden="true"
      />
    </span>
  )
}

export function SubscriptionCheckout() {
  const { user, refresh } = useAuth()
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const [pending, setPending] = useState<RazorpayResponse | null>(null)

  useEffect(() => {
    setEmail(user?.email || loadEmail() || "")
  }, [user?.email])

  const busy = status === "creating" || status === "awaiting" || status === "verifying"
  const active = !!user?.subscribed || status === "success"

  async function verifyPayment(response: RazorpayResponse) {
    setPending(response)
    setStatus("verifying")
    setError("")
    try {
      const res = await fetch("/api/verify-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...response, email: email.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        throw new Error(detailFrom(data, "Subscription could not be verified. Please try again."))
      }
      const savedEmail = typeof data.email === "string" ? data.email : email.trim()
      saveEmail(savedEmail)
      savePaymentReceipt("traitence-plus", {
        orderId: response.razorpay_subscription_id || "subscription",
        paymentId: response.razorpay_payment_id,
        email: savedEmail,
        paidAt: Date.now(),
        purchaseId: data.subscription_id ?? null,
      })
      await refresh()
      setPending(null)
      setStatus("success")
    } catch (err) {
      setPending(response)
      setStatus("error")
      setError(err instanceof Error ? err.message : "Subscription could not be verified.")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return
    setStatus("creating")
    setError("")
    setPending(null)

    try {
      const ready = await loadRazorpay()
      if (!ready || !window.Razorpay) {
        throw new Error("Could not load Razorpay. Check your connection and try again.")
      }

      const response = await fetch("/api/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          module_slug: "traitenceai",
          source_slug: "traitenceai",
          module_title: "TraitenceAI Plus",
        }),
      })
      const subscription = (await response.json().catch(() => ({}))) as SubscriptionResponse
      if (!response.ok || !subscription.subscription_id) {
        throw new Error(detailFrom(subscription, "Could not start the subscription. Please try again."))
      }

      const publicKey = subscription.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
      if (!publicKey) throw new Error("Payments are not configured yet. Please try again later.")

      const checkout = new window.Razorpay({
        key: publicKey,
        subscription_id: subscription.subscription_id,
        amount: subscription.amount,
        currency: subscription.currency || "INR",
        name: subscription.name || "Traitence",
        description: subscription.description || "Traitence Plus - monthly subscription",
        prefill: { email: subscription.prefill?.email || email.trim() },
        theme: { color: "#244b37" },
        handler: (result: RazorpayResponse) => void verifyPayment(result),
        modal: {
          ondismiss: () => setStatus((current) => (current === "awaiting" ? "idle" : current)),
        },
      })
      checkout.open()
      setStatus("awaiting")
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Could not start the subscription.")
    }
  }

  if (active) {
    return (
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-8 size-[28rem] -translate-x-1/2 opacity-30">
          <MorphBlob seed={8} breathe={false} className="size-full" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto mt-14 flex max-w-2xl flex-col items-center gap-5 rounded-3xl bg-card p-8 text-center shadow-[0_24px_80px_-40px_rgba(36,75,55,0.45)] md:p-12"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-8" aria-hidden="true" />
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <Crown className="size-3.5" aria-hidden="true" /> Traitence Plus active
          </span>
          <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">TraitenceAI is unlocked</h1>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Your subscription is active. Every assessment, full report and the AI guide are ready whenever you are.
          </p>
          <Link
            href="/ai"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 font-medium text-background transition-transform hover:-translate-y-0.5"
          >
            Open TraitenceAI <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </motion.div>
      </section>
    )
  }

  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-52 top-16 size-[32rem] opacity-35">
        <MorphBlob seed={4} breathe={false} className="size-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -right-56 top-1/3 size-[36rem] opacity-35">
        <MorphBlob seed={17} breathe={false} className="size-full" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pt-6 pb-12 md:pt-8 md:pb-16">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Ask TraitenceAI anything
          </p>
          <h1 className="min-h-[3.2em] max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight md:min-h-[2.4em] md:text-5xl">
            <TypewriterQuestions />
          </h1>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
            Real answers grounded in your assessment results - private, thoughtful, and in plain language.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Crown className="size-6 shrink-0" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-semibold">Traitence Plus</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">Everything you need to decode yourself, in one subscription.</p>
              </div>
            </div>

            <div className="flex items-baseline gap-3 border-y border-border py-5">
              <span className="text-5xl font-semibold tracking-tight">₹69</span>
              <span className="text-base text-muted-foreground">/month</span>
              <span className="text-base text-muted-foreground line-through">₹199/month</span>
            </div>

            <CoffeePriceComparison cups={2} />

            <div className="rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
              <p className="text-balance text-2xl font-bold leading-snug md:text-3xl">
                Your report is free when you subscribe
              </p>
              <p className="mt-1.5 text-sm leading-relaxed opacity-85">
                Subscribe to Traitence Plus and unlock this report, TraitenceAI and every assessment — no separate report payment.
              </p>
            </div>

            <ul className="flex flex-col gap-3">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-3 text-sm leading-relaxed">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-2xl bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              UPI Autopay or card. ₹69 auto-debits every month until you cancel - no lock-in.
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:sticky lg:top-20">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-[0_24px_80px_-40px_rgba(36,75,55,0.45)] md:p-8">
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Start your subscription</span>
                <h3 className="text-xl font-semibold">Total due today</h3>
              </div>
              <div className="flex flex-col gap-2.5 border-b border-border pb-4 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Regular Cost</span>
                  <span>₹199 /month</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Platform Fees</span>
                  <span>₹0</span>
                </div>
                <div className="flex items-center justify-between font-medium text-primary">
                  <span>Discount</span>
                  <span>−₹130 /month</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 pt-1">
                  <span className="text-sm font-medium">Balance amount</span>
                  <span className="text-2xl font-semibold">₹69 /month</span>
                </div>
                <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
              </div>

              <label htmlFor="subscription-email" className="text-sm font-medium">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="subscription-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-border bg-background py-3 pl-11 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 font-medium text-background transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {status === "verifying" ? "Confirming subscription..." : status === "awaiting" ? "Waiting for payment..." : status === "creating" ? "Starting payment..." : "Subscribe - ₹69/month"}
                {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
              </button>

              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              {status === "error" && pending && (
                <button
                  type="button"
                  onClick={() => void verifyPayment(pending)}
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium"
                >
                  <Check className="size-4" aria-hidden="true" /> Retry verification
                </button>
              )}

              <ul className="flex flex-col gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" /> Secure payment via Razorpay</li>
                <li className="flex items-center gap-2"><Zap className="size-4 shrink-0 text-primary" aria-hidden="true" /> Instant access - no waiting</li>
                <li className="flex items-center gap-2"><Lock className="size-4 shrink-0 text-primary" aria-hidden="true" /> Private &amp; never sold or shared</li>
              </ul>
            </form>
          </div>
        </div>

        <section className="mt-12 grid gap-4 sm:grid-cols-3" aria-label="What Plus includes">
          {[
            { icon: MessageCircle, title: "Ask anything", body: "Understand your strengths, patterns and next steps with guided conversations." },
            { icon: TrendingUp, title: "Track your growth", body: "Retake assessments and see how your profile changes over time." },
            { icon: RefreshCw, title: "Cancel anytime", body: "No lock-in. Your reports and history stay with you." },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex flex-col gap-2 rounded-3xl bg-card p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            )
          })}
        </section>
      </div>
    </div>
  )
}
