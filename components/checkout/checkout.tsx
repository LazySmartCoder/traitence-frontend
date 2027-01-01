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
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth"
import { MORE_REVIEWS, REVIEWS, Stars } from "@/components/home/testimonials"
import { sourceSlugFor, type Assessment } from "@/lib/assessments"
import { moduleCodeForSlug } from "@/lib/module-codes"
import { API_BASE_URL } from "@/lib/api-config"
import { useReportDetail } from "@/lib/report-detail"
import { CoffeePriceComparison } from "./coffee-price-comparison"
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
    price: "₹29",
    unit: "one-time",
    paise: 2900,
    tagline: "Unlock the full report for this assessment.",
    icon: FileText,
    features: [
      "Complete score & dimension breakdown",
      "Plain-language interpretation of every trait",
      "One practical experiment per dimension",
      "Behavioural patterns and contradictions",
      "Potential blind spots",
      "Strength utilisation",
      "Complete archetype and historical lens",
      "Question-by-question analysis",
      "Downloadable certificate",
    ],
  },
  plus: {
    name: "Traitence Plus",
    price: "₹69",
    unit: "/month",
    paise: 6900,
    tagline: "Every assessment, plus TraitenceAI to understand and grow.",
    icon: Crown,
    features: [
      "All 50+ assessments & full reports",
      "TraitenceAI — chat about your results and grow",
      "Unlimited retakes & progress tracking",
      "Shareable certificate for every assessment",
      "Cancel anytime, keep your data",
      "Complete dimension breakdown",
      "Detailed interpretations for every dimension",
      "Behavioural patterns and contradictions",
      "Potential blind spots",
      "Strength utilisation",
      "Personalised development exercises",
      "Complete archetype and historical lens",
      "Question-by-question analysis",
    ],
  },
} as const

type PlanId = keyof typeof PLANS

const CHECKOUT_REVIEWS = [...REVIEWS, ...MORE_REVIEWS]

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

export function Checkout({ assessment, embedded = false, onUnlocked }: { assessment: Assessment; embedded?: boolean; onUnlocked?: () => void }) {
  const code = moduleCodeForSlug(assessment.slug) ?? assessment.slug
  const router = useRouter()
  const { user, refresh } = useAuth()
  const detail = useReportDetail()
  const storedResult = useResult(assessment.slug)
  const result = detail?.result || storedResult
  const [plan, setPlan] = useState<PlanId>("report")
  const [email, setEmail] = useState("")
  const [paidEmail, setPaidEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const [pending, setPending] = useState<RazorpayResponse | null>(null)
  const [checkingPurchase, setCheckingPurchase] = useState(true)

  useEffect(() => {
    const onSelectPlus = () => setPlan("plus")
    window.addEventListener("traitence:select-plus-plan", onSelectPlus)
    return () => window.removeEventListener("traitence:select-plus-plan", onSelectPlus)
  }, [])

  useEffect(() => {
    const cached = user?.email || loadEmail()
    if (cached) setEmail(cached)
    if (!cached || (!result?.reportUid && !result?.scoreId)) {
      setCheckingPurchase(false)
      return
    }

    let active = true
    const params = new URLSearchParams({ email: cached, module_id: code })
    if (result?.reportUid) params.set("report_uid", String(result.reportUid))
    fetch(`${API_BASE_URL}/api/assessments/scores/${result?.scoreId ?? 0}/purchase/?${params.toString()}`, {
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
  }, [code, result?.reportUid, result?.scoreId, router, user?.email])

  const active = PLANS[plan]
  const sessionEmail = (user?.email || email).trim()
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

    const finalize = async (savedEmail: string, purchaseId: number | string | null) => {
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
      detail?.reload?.()
      await refresh()
      if (embedded) onUnlocked?.()
    }

    try {
      const res = await fetch(isSubscription ? "/api/verify-subscription" : "/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...response,
          email: sessionEmail,
          module_id: code,
          report_uid: result?.reportUid ?? null,
          report_id: result?.reportId ?? null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        throw new Error(detailFrom(data, "Payment could not be verified. Please try again."))
      }
      await finalize(
        typeof data.email === "string" ? data.email : sessionEmail,
        data.purchase_id ?? data.report_id ?? null,
      )
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Payment could not be verified.")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!sessionEmail) return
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
            email: sessionEmail,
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
          prefill: { email: subscription.prefill?.email || sessionEmail },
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
          email: sessionEmail,
          score_id: result?.scoreId,
          report_uid: result?.reportUid ?? null,
          report_id: result?.reportId ?? null,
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
        prefill: { email: order.prefill?.email || sessionEmail },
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
    <div className={embedded ? "" : "relative overflow-hidden"}>
      {!embedded && <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-40" />}
      {!embedded && <div aria-hidden="true" className="pointer-events-none absolute -left-48 top-24 size-[32rem] opacity-40"><MorphBlob seed={assessment.seed} breathe={false} className="size-full" /></div>}
      {!embedded && <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-1/3 size-[36rem] opacity-40"><MorphBlob seed={assessment.seed + 9} breathe={false} className="size-full" /></div>}

      <div className={embedded ? "" : "relative mx-auto max-w-6xl px-5 pt-6 pb-12 md:pt-8 md:pb-16"}>
        {!embedded && (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Assessment complete
            </span>
            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
              Prove what you&apos;re <span className="text-primary">capable of.</span>
            </h1>
            <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
              This isn&apos;t just about knowing yourself - it&apos;s about proving your ability with evidence you can put on
              your resume or LinkedIn. Pay once to see this report, or go all-in with Traitence Plus.
            </p>
          </div>
        )}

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
          <div className={cn(embedded ? "mt-2" : "mt-10", "grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start")}>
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
                    id={id === "plus" ? "traitence-plus-plan" : undefined}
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
                            "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                            selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                          )}
                        >
                          <Icon className="size-5 shrink-0" aria-hidden="true" />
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

                    <CoffeePriceComparison cups={id === "plus" ? 2 : 1} />

                    {id === "plus" ? (
                      <div className="rounded-2xl bg-primary px-4 py-4 text-primary-foreground">
                        <p className="text-balance text-xl font-bold leading-snug md:text-2xl">
                          This report is free when you subscribe
                        </p>
                        <p className="mt-1 text-xs leading-relaxed opacity-85">
                          Traitence Plus unlocks this report, TraitenceAI and every assessment — no extra ₹29 charge.
                        </p>
                      </div>
                    ) : null}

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
                      ? "All 50+ assessments, full reports and TraitenceAI."
                      : `Full ${assessment.title} report for this attempt.`}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 border-y border-border py-4 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Regular Cost</span>
                    <span>{plan === "plus" ? "₹199 /month" : "₹99"}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Platform Fees</span>
                    <span>₹0</span>
                  </div>
                  <div className="flex items-center justify-between font-medium text-primary">
                    <span>Discount</span>
                    <span>{plan === "plus" ? "−₹130 /month" : "−₹70"}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium">Balance amount</span>
                    <span className="text-2xl font-semibold tracking-tight">{active.price}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
                </div>

                {plan === "plus" && (
                  <p className="flex items-start gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                    <RefreshCw className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    UPI Autopay or card. ₹69 auto-debits every month until you cancel — no lock-in.
                  </p>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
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
                            ? "Subscribe — ₹69/month"
                            : "Pay ₹29 & view report"}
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
            </div>
          </div>
        )}

        <section className="mt-12 flex flex-col gap-6" aria-labelledby="reviews-title">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-1">
              <h2 id="reviews-title" className="text-2xl font-semibold tracking-tight md:text-3xl">
                People who took the leap
              </h2>
              <p className="text-sm text-muted-foreground">Real reflections from across India — unedited, in their words.</p>
            </div>
            <Link
              href="/reviews"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              See all reviews
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CHECKOUT_REVIEWS.map((review) => (
              <figure key={review.name} className="flex flex-col gap-3 rounded-3xl bg-card p-5">
                <div className="flex items-center gap-3">
                  <Stars value={review.rating} className="[&_svg]:size-3.5" />
                  <span className="text-xs font-medium text-muted-foreground">{review.rating}.0 rating</span>
                </div>
                <blockquote className="text-sm leading-relaxed text-muted-foreground">&ldquo;{review.quote}&rdquo;</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 pt-2">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white ring-1 ring-black/5"
                    style={{
                      backgroundImage: `linear-gradient(150deg, ${review.base} 0%, ${review.deep} 100%)`,
                    }}
                    aria-hidden="true"
                  >
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-semibold">
                      <span className="truncate">{review.name}</span>
                      <BadgeCheck aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{review.role}</p>
                  </div>
                </figcaption>
                <ul className="flex flex-wrap gap-2">
                  {review.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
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
                body: "Research-informed questions with transparent, response-based scoring.",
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
