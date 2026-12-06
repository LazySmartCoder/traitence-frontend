"use client"

import { motion } from "motion/react"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Crown,
  FileText,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Quote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { sourceSlugFor, type Assessment } from "@/lib/assessments"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { API_BASE_URL } from "@/lib/api-config"
import {
  loadEmail,
  loadSubmissionPayload,
  saveEmail,
  savePaymentReceipt,
  type SubmissionPayload,
  useResult,
} from "@/lib/store"
import { cn } from "@/lib/utils"
import { MorphBlob } from "../morph-blob"

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id?: string
  razorpay_subscription_id?: string
  razorpay_signature?: string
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

interface RazorpaySubscriptionResponse {
  subscription_id: string
  key_id: string
  amount: number
  currency: string
  name?: string
  description?: string
  prefill?: { email?: string }
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void }
  }
}

type Status = "idle" | "creating" | "awaiting" | "verifying" | "success" | "error"

const PLANS = {
  report: {
    name: "Your report",
    price: "₹25",
    unit: "one-time",
    paise: 2500,
    tagline: "Unlock the full report for this assessment.",
    icon: FileText,
    features: [
      "Complete score & dimension breakdown",
      "Plain-language interpretation of every trait",
      "One practical experiment per dimension",
      "Downloadable PDF, emailed to you instantly",
    ],
  },
  plus: {
    name: "Traitence Plus",
    price: "₹99",
    unit: "/month",
    paise: 9900,
    tagline: "Every assessment, plus TraitenceAI to understand and grow.",
    icon: Crown,
    features: [
      "All 20 assessments & full reports",
      "TraitenceAI — chat about your results and grow",
      "Unlimited retakes & progress tracking",
      "Shareable evidence for your résumé or LinkedIn",
      "Cancel anytime, keep your data",
    ],
  },
} as const

type PlanId = keyof typeof PLANS

const REVIEWS = [
  {
    name: "Rohan Mehta",
    role: "Product Analyst · Bengaluru",
    quote:
      "Took this on a whim after a friend forwarded it. The report was scarily accurate about how I freeze up under deadlines. Paid ₹25 without thinking twice — cheaper than my morning coffee.",
  },
  {
    name: "Priya Nair",
    role: "Marketing Manager · Kochi",
    quote:
      "I've done those foreign personality tests before and always felt they were too generic. This one actually explained why I behave a certain way at work. The LinkedIn-ready summary is a nice touch.",
  },
  {
    name: "Aditya Sharma",
    role: "Final-year student · Delhi",
    quote:
      "₹99 a month for all the modules plus the AI chat is genuinely good value. I've been using it before interviews and it's helped me talk about my strengths with actual examples.",
  },
  {
    name: "Sneha Iyer",
    role: "HR Lead · Chennai",
    quote:
      "Very clean, no clutter, and the payment was quick. Got my report on email within a minute. As someone who screens candidates for a living, the evidence-based approach really stood out.",
  },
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

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
}

export function Checkout({ assessment }: { assessment: Assessment }) {
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const router = useRouter()
  const result = useResult(assessment.slug)
  const [plan, setPlan] = useState<PlanId>("report")
  const [email, setEmail] = useState("")
  const [paidEmail, setPaidEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const [pending, setPending] = useState<RazorpayResponse | null>(null)
  const [checkingPurchase, setCheckingPurchase] = useState(true)

  useEffect(() => {
    const cached = loadEmail()
    if (cached) setEmail(cached)
    if (!cached || !result?.scoreId) {
      setCheckingPurchase(false)
      return
    }

    let active = true
    fetch(`${API_BASE_URL}/api/assessments/scores/${result.scoreId}/purchase/?email=${encodeURIComponent(cached)}&module_id=${encodeURIComponent(code)}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(typeof data?.detail === "string" ? data.detail : "Could not check purchase.")
        return data
      })
      .then((data) => {
        if (active && data.purchased) router.replace(`/assessments/${code}/results`)
      })
      .catch((error: unknown) => {
        if (!active) return
        setError(error instanceof Error ? error.message : "Could not check purchase status.")
        setStatus("error")
      })
      .finally(() => {
        if (active) setCheckingPurchase(false)
      })

    return () => {
      active = false
    }
  }, [code, result?.scoreId, router])

  const active = PLANS[plan]
  const busy = status === "creating" || status === "awaiting" || status === "verifying"

  if (checkingPurchase) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">Checking your purchase…</div>
  }

  async function verifyPayment(response: RazorpayResponse) {
    setPending(response)
    setStatus("verifying")
    setError("")

    const isSubscription = !!response.razorpay_subscription_id
    const receiptId = response.razorpay_order_id ?? response.razorpay_subscription_id ?? ""

    const finalize = (savedEmail: string, purchaseId: number | string | null) => {
      saveEmail(savedEmail)
      savePaymentReceipt(assessment.slug, {
        orderId: receiptId,
        paymentId: response.razorpay_payment_id,
        email: savedEmail,
        paidAt: Date.now(),
        purchaseId,
      })
      setPaidEmail(savedEmail)
      setPending(null)
      setStatus("success")
    }

    try {
      const res = await fetch(isSubscription ? "/api/verify-subscription" : "/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(response),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        throw new Error(detailFrom(data, "Payment could not be verified. Please try again."))
      }
      finalize(typeof data.email === "string" ? data.email : email.trim(), data.purchase_id ?? null)
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Payment could not be verified.")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return
    if (plan === "report" && !result?.scoreId) {
      setStatus("error")
      setError("Complete the assessment first so your purchase can be linked to its saved score.")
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
      result: result ?? {
        slug: assessment.slug,
        completedAt: Date.now(),
        overall: 0,
        dimensions: assessment.dimensions.map((d) => ({
          key: d.key,
          label: d.label,
          score: 0,
          band: "balanced" as const,
        })),
        reflections: [],
      },
      completedAt: Date.now(),
    }

    try {
      const ready = await loadRazorpay()
      if (!ready || !window.Razorpay) {
        throw new Error("Could not load Razorpay. Check your connection and try again.")
      }

      if (plan === "plus") {
        const response = await fetch("/api/create-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            module_slug: payload.moduleSlug,
            source_slug: payload.sourceSlug,
            module_title: payload.moduleTitle,
          }),
        })
        const subscription = (await response.json().catch(() => ({}))) as RazorpaySubscriptionResponse & {
          detail?: string
        }
        if (!response.ok || !subscription?.subscription_id) {
          throw new Error(
            detailFrom(subscription, "Could not start the subscription. Please try again in a moment."),
          )
        }

        const publicKey = subscription.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
        if (!publicKey) throw new Error("Payments are not configured yet. Please try again later.")

        const checkout = new window.Razorpay({
          key: publicKey,
          subscription_id: subscription.subscription_id,
          amount: subscription.amount,
          currency: subscription.currency,
          name: subscription.name ?? "Traitence",
          description: subscription.description ?? "Traitence Plus — monthly subscription",
          prefill: { email: subscription.prefill?.email ?? email.trim() },
          theme: { color: "#244b37" },
          handler: (r: RazorpayResponse) => {
            void verifyPayment(r)
          },
          modal: {
            ondismiss: () => setStatus((current) => (current === "awaiting" ? "idle" : current)),
          },
        })
        checkout.open()
        setStatus("awaiting")
        return
      }

      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          score_id: result?.scoreId,
          module_id: code,
          module_slug: payload.moduleSlug,
          source_slug: payload.sourceSlug,
          module_title: payload.moduleTitle,
          answers: payload.answers,
          result: payload.result,
          client_completed_at: payload.completedAt,
          plan,
          amount: active.paise,
        }),
      })
      const order = (await response.json().catch(() => ({}))) as RazorpayOrderResponse & { detail?: string }
      if (response.ok && order.already_purchased) {
        router.replace(`/assessments/${code}/results`)
        return
      }
      if (!response.ok || !order.order_id) {
        throw new Error(detailFrom(order, "Could not start the payment. Please try again."))
      }

      const publicKey = order.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
      if (!publicKey) throw new Error("Payments are not configured yet. Please try again later.")

      const options: Record<string, unknown> = {
        key: publicKey,
        amount: order.amount,
        currency: order.currency,
        name: order.name ?? "Traitence",
        description: order.description ?? `${assessment.title} report`,
        prefill: { email: order.prefill?.email ?? email.trim() },
        theme: { color: "#244b37" },
        handler: (r: RazorpayResponse) => {
          void verifyPayment(r)
        },
        modal: {
          ondismiss: () => setStatus((current) => (current === "awaiting" ? "idle" : current)),
        },
      }
      options.order_id = order.order_id

      const checkout = new window.Razorpay(options)
      checkout.open()
      setStatus("awaiting")
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Could not start the payment.")
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-48 top-24 size-[32rem] opacity-40">
        <MorphBlob seed={assessment.seed} breathe={false} className="size-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-1/3 size-[36rem] opacity-40">
        <MorphBlob seed={assessment.seed + 9} breathe={false} className="size-full" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 py-12 md:py-16">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Assessment complete
          </span>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Prove what you&apos;re <span className="text-primary">capable of.</span>
          </h1>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
            This isn&apos;t just about knowing yourself — it&apos;s about proving your ability with evidence you can put on
            your résumé or LinkedIn. Pay once to see this report, or go all-in with Traitence Plus.
          </p>
        </div>

        {status === "success" ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-5 rounded-3xl bg-card p-8 text-center md:p-12"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-8" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Payment successful</h2>
              <p className="text-pretty leading-relaxed text-muted-foreground">
                {plan === "plus"
                  ? "Traitence Plus is now active. Every assessment, full reports and TraitenceAI are unlocked."
                  : "Your full report is unlocked and on its way."}{" "}
                {paidEmail && (
                  <>
                    A receipt has been sent to <span className="font-medium text-foreground">{paidEmail}</span>.
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={result ? `/assessments/${code}/results` : "/you"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 font-medium text-background transition-transform hover:-translate-y-0.5"
              >
                {plan === "plus" ? "Explore TraitenceAI" : result ? "View your report" : "Go to your profile"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 font-medium transition-colors hover:border-foreground/40"
              >
                Back home
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-semibold tracking-tight">Choose how deep you want to go</h2>
                <p className="text-sm text-muted-foreground">Switch plans anytime — both unlock instantly.</p>
              </div>

              {(Object.keys(PLANS) as PlanId[]).map((id) => {
                const option = PLANS[id]
                const Icon = option.icon
                const selected = plan === id
                const recommended = id === "plus"
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPlan(id)}
                    aria-pressed={selected}
                    className={cn(
                      "relative flex flex-col gap-4 rounded-3xl border p-6 text-left transition-all",
                      selected
                        ? "border-primary bg-card shadow-[0_18px_60px_-30px_rgba(36,75,55,0.55)]"
                        : "border-border bg-card/60 hover:border-foreground/20",
                    )}
                  >
                    {recommended && (
                      <span className="absolute -top-3 right-6 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                        Best value
                      </span>
                    )}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span
                          className={cn(
                            "flex size-11 items-center justify-center rounded-2xl",
                            selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                          )}
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <div className="flex flex-col gap-1">
                          <h3 className="text-lg font-semibold">{option.name}</h3>
                          <p className="text-sm leading-relaxed text-muted-foreground">{option.tagline}</p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
                        )}
                      >
                        {selected && <Check className="size-3" aria-hidden="true" />}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-semibold tracking-tight">{option.price}</span>
                      <span className="text-sm text-muted-foreground">{option.unit}</span>
                    </div>

                    <ul className="flex flex-col gap-2">
                      {option.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm leading-relaxed">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col gap-4 lg:sticky lg:top-20">
              <div className="flex flex-col gap-5 rounded-3xl bg-card p-6 md:p-8">
                <div className="flex flex-col gap-1">
                  <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Your order</span>
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-xl font-semibold tracking-tight">{active.name}</h2>
                    <span className="text-sm text-muted-foreground">{active.unit}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {plan === "plus"
                      ? "All 20 assessments, full reports and TraitenceAI."
                      : `Full ${assessment.title} report for this attempt.`}
                  </p>
                </div>

                <div className="flex items-baseline justify-between border-y border-border py-4">
                  <span className="text-sm font-medium">Total due today</span>
                  <span className="text-2xl font-semibold tracking-tight">{active.price}</span>
                </div>

                {plan === "plus" && (
                  <p className="flex items-start gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                    <RefreshCw className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    UPI Autopay or card. ₹99 auto-debits every month until you cancel — no lock-in.
                  </p>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                  <label htmlFor="checkout-email" className="text-sm font-medium">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                    {status === "verifying"
                      ? "Confirming payment…"
                      : status === "awaiting"
                        ? "Waiting for payment…"
                        : status === "creating"
                          ? "Starting payment…"
                          : plan === "plus"
                            ? "Subscribe — ₹99/month"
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
                    <Zap className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    Instant access — no waiting
                  </li>
                  <li className="flex items-center gap-2">
                    <Lock className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    Private &amp; never sold or shared
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-center gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
                <BadgeCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                Trusted by 12,000+ people across India
              </div>
            </div>
          </div>
        )}

        <section className="mt-12 overflow-hidden rounded-3xl bg-foreground p-6 text-background md:p-10">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div className="flex flex-col gap-3">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-accent">More than a score</span>
              <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
                This is not just about knowing yourself.
              </h2>
              <p className="max-w-2xl text-pretty leading-relaxed text-background/70">
                It&apos;s about proving your ability with evidence — scores, breakdowns and insights you can actually
                show on your résumé or LinkedIn profile. Backed by research, explained in plain language.
              </p>
            </div>
            <div className="flex gap-3">
              <span className="flex items-center gap-2 rounded-full border border-background/20 px-4 py-2 text-sm">
                <FileText className="size-4 text-accent" aria-hidden="true" /> Résumé-ready
              </span>
              <span className="flex items-center gap-2 rounded-full border border-background/20 px-4 py-2 text-sm">
                <TrendingUp className="size-4 text-accent" aria-hidden="true" /> LinkedIn-ready
              </span>
            </div>
          </div>
        </section>

        <section className="mt-12 flex flex-col gap-6" aria-labelledby="reviews-title">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-1">
              <h2 id="reviews-title" className="text-2xl font-semibold tracking-tight md:text-3xl">
                People who took the leap
              </h2>
              <p className="text-sm text-muted-foreground">Real reflections from across India — unedited, in their words.</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="flex text-primary" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </span>
              <span className="font-medium">4.9 / 5</span>
              <span className="text-muted-foreground">· 2,300+ reviews</span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {REVIEWS.map((review) => (
              <figure key={review.name} className="flex flex-col gap-3 rounded-3xl bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="flex text-primary" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </span>
                  <Quote className="size-4 text-border" aria-hidden="true" />
                </div>
                <blockquote className="text-sm leading-relaxed text-muted-foreground">“{review.quote}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 pt-2">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                    {initials(review.name)}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{review.name}</span>
                    <span className="text-xs text-muted-foreground">{review.role}</span>
                  </div>
                  <BadgeCheck className="ml-auto size-4 shrink-0 text-primary" aria-hidden="true" />
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-3" aria-label="Why people trust Traitence">
          {[
            {
              icon: ShieldCheck,
              title: "Secure by Razorpay",
              body: "Payments are encrypted and processed by India's most trusted gateway.",
            },
            {
              icon: MessageCircle,
              title: "TraitenceAI in Plus",
              body: "Chat through your results, understand the why, and get a plan to grow.",
            },
            {
              icon: BadgeCheck,
              title: "Research-informed",
              body: "Scores modelled on professional assessment standards — not guesswork.",
            },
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
